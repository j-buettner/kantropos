package com.mpg.kantropos.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.mpg.kantropos.controller.dtos.*;
import com.mpg.kantropos.exception.DialogueNotFoundException;
import com.mpg.kantropos.exception.ExchangeNotFoundException;
import com.mpg.kantropos.exception.JsonNotCreatableException;
import com.mpg.kantropos.model.Dialogue;
import com.mpg.kantropos.model.Exchange;
import com.mpg.kantropos.model.SourceNode;
import com.mpg.kantropos.repository.DialogueRepository;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.stream.StreamSupport;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DialogueService {

  private final ObjectMapper objectMapper;
  private final RagRedirectService ragRedirectService;
  private final DialogueRepository dialogueRepository;
  private final ResponseCreator responseCreator;

  public DialogueService(
      ObjectMapper objectMapper,
      RagRedirectService ragRedirectService,
      DialogueRepository dialogueRepository,
      ResponseCreator responseCreator) {
    this.objectMapper = objectMapper;
    this.ragRedirectService = ragRedirectService;
    this.dialogueRepository = dialogueRepository;
    this.responseCreator = responseCreator;
  }

  @Transactional
  public ExchangeResponse startNewDialogue(String question) {
    var newExchange = createNewExchange(Collections.emptyList(), question);
    return responseCreator.createExchangeResponse(createDialogue(newExchange));
  }

  @Transactional
  public ExchangeResponse continueDialogue(String dialogueId, String question) {
    var dialogue =
        dialogueRepository
            .findById(dialogueId)
            .orElseThrow(() -> new DialogueNotFoundException(dialogueId));
    var newExchange = createNewExchange(getContext(dialogue.getExchanges()), question);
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
  public ActiveDialogueDTO getDialogue(String dialogueId) {
    var dialogue =
        dialogueRepository
            .findById(dialogueId)
            .orElseThrow(() -> new DialogueNotFoundException(dialogueId));
    var exchanges =
        dialogue.getExchanges().stream()
            .map(
                exchange ->
                    new ExchangeDTO(exchange.getId(), exchange.getQuestion(), exchange.getAnswer()))
            .toList();
    var lastExchange = dialogue.getLastExchange();
    return new ActiveDialogueDTO(
        exchanges,
        lastExchange.getId(),
        responseCreator.getReferenceDTOs(lastExchange.getSourceNodes()));
  }

  @Transactional
  public List<ReferenceDTO> getReferences(String dialogueId, Long exchangeId) {
    var dialogue =
        dialogueRepository
            .findById(dialogueId)
            .orElseThrow(() -> new DialogueNotFoundException(dialogueId));
    var activeExchange =
        dialogue.getExchanges().stream()
            .filter(exchange -> exchange.getId().equals(exchangeId))
            .findFirst()
            .orElseThrow(() -> new ExchangeNotFoundException(dialogueId, exchangeId));
    return responseCreator.getReferenceDTOs(activeExchange.getSourceNodes());
  }

  private Exchange createNewExchange(List<ExchangeDTO> context, String question) {
    var response = ragRedirectService.retrieveResponse(context, question);
    return createExchange(question, response);
  }

  private Dialogue createDialogue(Exchange newExchange) {
    return dialogueRepository.save(new Dialogue(newExchange.getQuestion(), List.of(newExchange)));
  }

  private Dialogue updateDialogue(Dialogue dialogue, Exchange newExchange) {
    dialogue.getExchanges().add(newExchange);
    return dialogueRepository.save(dialogue);
  }

  private List<ExchangeDTO> getContext(List<Exchange> exchanges) {
    return exchanges.stream()
        .map(
            exchange ->
                new ExchangeDTO(exchange.getId(), exchange.getQuestion(), exchange.getAnswer()))
        .toList();
  }

  private Exchange createExchange(String question, String response) {
    try {
      var jsonNodeRoot = objectMapper.readTree(response);
      var answer = jsonNodeRoot.path("response").asText();
      var corpus = jsonNodeRoot.path("corpus").asText();
      var sourceNodes = extractSourceNodes(jsonNodeRoot.get("source_nodes"), corpus);
      return new Exchange(question, answer, sourceNodes);
    } catch (JsonProcessingException e) {
      throw new JsonNotCreatableException(
          String.format("Error parsing JSON response: \"%s\"", response));
    }
  }

  private List<SourceNode> extractSourceNodes(JsonNode sourceNodes, String corpus) {
    if (sourceNodes == null || !sourceNodes.isArray() || sourceNodes.isEmpty()) {
      return new ArrayList<>();
    }
    return StreamSupport.stream(sourceNodes.spliterator(), false)
        .map(sourceNode -> createSourceNode(sourceNode, corpus))
        .toList();
  }

  private SourceNode createSourceNode(JsonNode sourceNode, String corpus) {
    return new SourceNode(
        sourceNode.findValue("filename").asText(),
        corpus,
        sourceNode.findValue("text").asText(),
        sourceNode.get("score").asDouble());
  }
}
