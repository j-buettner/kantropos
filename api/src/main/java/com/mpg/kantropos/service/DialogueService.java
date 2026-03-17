package com.mpg.kantropos.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.mpg.kantropos.controller.dtos.*;
import com.mpg.kantropos.exception.DialogueNotFoundException;
import com.mpg.kantropos.exception.ExchangeNotFoundException;
import com.mpg.kantropos.exception.JsonNotCreatableException;
import com.mpg.kantropos.exception.MismatchedExchangeException;
import com.mpg.kantropos.model.*;
import com.mpg.kantropos.repository.DialogueRepository;
import com.mpg.kantropos.repository.LlmConfigRepository;
import com.mpg.kantropos.repository.RetrievalConfigRepository;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import java.util.stream.StreamSupport;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DialogueService {

  private final ObjectMapper objectMapper;
  private final RagRedirectService ragRedirectService;
  private final DialogueRepository dialogueRepository;
  private final LlmConfigRepository llmConfigRepository;
  private final RetrievalConfigRepository retrievalConfigRepository;
  private final ResponseCreator responseCreator;
  private final DialogueToPdfTransformer dialogueToPdfTransformer;

  public DialogueService(
      ObjectMapper objectMapper,
      RagRedirectService ragRedirectService,
      DialogueRepository dialogueRepository,
      LlmConfigRepository llmConfigRepository,
      RetrievalConfigRepository retrievalConfigRepository,
      ResponseCreator responseCreator,
      DialogueToPdfTransformer dialogueToPdfTransformer) {
    this.objectMapper = objectMapper;
    this.ragRedirectService = ragRedirectService;
    this.dialogueRepository = dialogueRepository;
    this.llmConfigRepository = llmConfigRepository;
    this.retrievalConfigRepository = retrievalConfigRepository;
    this.responseCreator = responseCreator;
    this.dialogueToPdfTransformer = dialogueToPdfTransformer;
  }

  @Transactional
  public ExchangeResponse startNewDialogue(String question, String corpus) {
    var newExchange = createNewExchange(question, corpus, Collections.emptyList());
    return responseCreator.createExchangeResponse(createDialogue(newExchange));
  }

  @Transactional
  public ExchangeResponse continueDialogue(String dialogueId, String question, String corpus) {
    var dialogue = getDialogue(dialogueId);
    var context = dialogue.getExchanges().stream().map(ExchangeDTO::new).toList();
    var newExchange = createNewExchange(question, corpus, context);
    return responseCreator.createExchangeResponse(updateDialogue(dialogue, newExchange));
  }

  @Transactional(readOnly = true)
  public List<DialogueDTO> getDialogues(String userId) {
    var dialogues = dialogueRepository.findByUserIdOrderByCreatedDateDesc(userId);
    return dialogues.stream()
        .map(
            dialogue ->
                new DialogueDTO(
                    dialogue.getDialogueId(), dialogue.getCreatedDate(), dialogue.getTitle()))
        .toList();
  }

  @Transactional(readOnly = true)
  public ActiveDialogueDTO getActiveDialogue(String dialogueId) {
    var dialogue = getDialogue(dialogueId);
    var exchanges = dialogue.getExchanges().stream().map(ExchangeDTO::new).toList();
    var lastExchange = dialogue.getLastExchange();
    return new ActiveDialogueDTO(
        exchanges,
        lastExchange.getId(),
        responseCreator.getReferenceDTOs(lastExchange.getSourceNodes()));
  }

  @Transactional
  public List<ReferenceDTO> getReferences(String dialogueId, Long exchangeId) {
    var dialogue = getDialogue(dialogueId);
    var activeExchange =
        Stream.concat(
                dialogue.getExchanges().stream(),
                dialogue.getExchanges().stream()
                    .filter(e -> e.getDeepSearch() != null)
                    .flatMap(e -> e.getDeepSearch().getFollowUps().stream()))
            .filter(exchange -> exchange.getId().equals(exchangeId))
            .findFirst()
            .orElseThrow(() -> new ExchangeNotFoundException(dialogueId, exchangeId));
    return responseCreator.getReferenceDTOs(activeExchange.getSourceNodes());
  }

  @Transactional(readOnly = true)
  public byte[] getDialoguePdf(String dialogueId, Instant timestamp) {
    var dialogue = getDialogue(dialogueId);
    return dialogueToPdfTransformer.transformExchangesToPdf(dialogue.getExchanges(), timestamp);
  }

  @Transactional(readOnly = true)
  public List<FullExchangeDTO> getFullDialogue(String dialogueId) {
    var exchanges = getDialogue(dialogueId).getExchanges();
    return exchanges.stream()
        .map(
            exchange -> {
              var llmConfigDTO =
                  exchange
                      .getLlmConfig()
                      .map(config -> new LlmConfigDTO(config.getModel(), config.getTemperature()))
                      .orElse(null);
              var retrievalConfigDTO =
                  exchange
                      .getRetrievalConfig()
                      .map(
                          config ->
                              new RetrievalConfigDTO(
                                  config.getModel(),
                                  config.getSimilarityCutoff(),
                                  config.getSimilarityTopK(),
                                  config.getPostprocessor()))
                      .orElse(null);
              return new FullExchangeDTO(
                  exchange.getQuestion(),
                  exchange.getAnswer(),
                  llmConfigDTO,
                  responseCreator.getReferenceDTOs(exchange.getSourceNodes()),
                  retrievalConfigDTO);
            })
        .toList();
  }

  public Dialogue getDialogue(String dialogueId) {
    return dialogueRepository
        .findById(dialogueId)
        .orElseThrow(() -> new DialogueNotFoundException(dialogueId));
  }

  public Exchange getIfLatestExchange(Dialogue dialogue, Long exchangeId) {
    var lastExchange = dialogue.getLastExchange();
    if (!lastExchange.getId().equals(exchangeId)) {
      throw new MismatchedExchangeException(exchangeId);
    }
    return lastExchange;
  }

  public Exchange createNewExchange(String question, String corpus, List<ExchangeDTO> context) {
    var response = ragRedirectService.retrieveResponse(question, corpus, context);
    return createExchange(question, response);
  }

  private Dialogue createDialogue(Exchange newExchange) {
    return dialogueRepository.save(
        new Dialogue(newExchange.getQuestion(), new ArrayList<>(List.of(newExchange))));
  }

  private Dialogue updateDialogue(Dialogue dialogue, Exchange newExchange) {
    dialogue.getExchanges().add(newExchange);
    return dialogueRepository.save(dialogue);
  }

  private Exchange createExchange(String question, String response) {
    try {
      var jsonNodeRoot = objectMapper.readTree(response);
      var answer = jsonNodeRoot.path("response").asText();
      var thinkingNode = jsonNodeRoot.path("thinking");
      var thinking = Optional.ofNullable(thinkingNode.isNull() ? null : thinkingNode.asText());
      var corpus = jsonNodeRoot.path("corpus").asText();
      var sourceNodes = extractSourceNodes(jsonNodeRoot.get("source_nodes"), corpus);
      var llmConfig = getLlmConfig(jsonNodeRoot.get("llm_config"));
      var retrievalConfig = getRetrievalConfig(jsonNodeRoot.get("retrieval_config"));
      var exchange = new Exchange(question, answer, new ArrayList<>(List.of(corpus)), sourceNodes);
      thinking.ifPresent(exchange::setThinking);
      llmConfig.ifPresent(exchange::setLlmConfig);
      retrievalConfig.ifPresent(exchange::setRetrievalConfig);
      return exchange;
    } catch (JsonProcessingException e) {
      throw new JsonNotCreatableException(
          String.format("Error parsing JSON response: \"%s\"", response));
    }
  }

  private Optional<LlmConfig> getLlmConfig(JsonNode config) {
    if (config == null) {
      return Optional.empty();
    }
    var llmConfig = new LlmConfig(config.get("model").asText());
    if (config.has("temperature")) {
      llmConfig.setTemperature((float) config.get("temperature").asDouble());
    }
    if (llmConfigRepository
        .findByModelAndTemperature(llmConfig.getModel(), llmConfig.getTemperature())
        .isEmpty()) {
      llmConfigRepository.save(llmConfig);
    } else {
      return llmConfigRepository.findByModelAndTemperature(
          llmConfig.getModel(), llmConfig.getTemperature());
    }
    return Optional.of(llmConfig);
  }

  private Optional<RetrievalConfig> getRetrievalConfig(JsonNode config) {
    if (config == null) {
      return Optional.empty();
    }
    var retrievalConfig = new RetrievalConfig(config.get("model").asText());
    if (config.has("similarity_cutoff")) {
      retrievalConfig.setSimilarityCutoff((float) config.get("similarity_cutoff").asDouble());
    }
    if (config.has("similarity_top_k")) {
      retrievalConfig.setSimilarityTopK(config.get("similarity_top_k").asInt());
    }
    if (config.has("postprocessor")) {
      retrievalConfig.setPostprocessor(config.get("postprocessor").asText());
    }
    if (retrievalConfigRepository
        .findByModelAndSimilarityCutoffAndSimilarityTopKAndPostprocessor(
            retrievalConfig.getModel(),
            retrievalConfig.getSimilarityCutoff(),
            retrievalConfig.getSimilarityTopK(),
            retrievalConfig.getPostprocessor())
        .isEmpty()) {
      retrievalConfigRepository.save(retrievalConfig);
    } else {
      return retrievalConfigRepository
          .findByModelAndSimilarityCutoffAndSimilarityTopKAndPostprocessor(
              retrievalConfig.getModel(),
              retrievalConfig.getSimilarityCutoff(),
              retrievalConfig.getSimilarityTopK(),
              retrievalConfig.getPostprocessor());
    }
    return Optional.of(retrievalConfig);
  }

  private List<SourceNode> extractSourceNodes(JsonNode sourceNodes, String corpus) {
    if (sourceNodes == null || !sourceNodes.isArray() || sourceNodes.isEmpty()) {
      return new ArrayList<>();
    }
    return StreamSupport.stream(sourceNodes.spliterator(), false)
        .map(sourceNode -> createSourceNode(sourceNode, corpus))
        .collect(Collectors.toCollection(ArrayList::new));
  }

  private SourceNode createSourceNode(JsonNode sourceNode, String corpus) {
    return new SourceNode(
        sourceNode.findValue("filename").asText(),
        corpus,
        sourceNode.findValue("text").asText(),
        sourceNode.get("score").asDouble());
  }
}
