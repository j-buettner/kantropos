package com.mpg.kantropos.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.mpg.kantropos.exception.ResponseNotCreatableException;
import com.mpg.kantropos.model.DialogueContext;
import com.mpg.kantropos.model.Exchange;
import com.mpg.kantropos.model.SourceNode;
import com.mpg.kantropos.repository.DialogueContextRepository;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.StreamSupport;
import org.springframework.stereotype.Service;

@Service
public class DialogueContextService {

  private final ObjectMapper objectMapper;
  private final DialogueContextRepository dialogueContextRepository;

  public DialogueContextService(
      ObjectMapper objectMapper, DialogueContextRepository dialogueContextRepository) {
    this.objectMapper = objectMapper;
    this.dialogueContextRepository = dialogueContextRepository;
  }

  public DialogueContext createDialogueContext(String question, String response) {
    var exchange = createExchange(question, response);
    var dialogueContext = new DialogueContext(new ArrayList<>(List.of(exchange)));
    return dialogueContextRepository.save(dialogueContext);
  }

  public DialogueContext updateDialogueContext(
      DialogueContext dialogueContext, String question, String response) {
    var exchange = createExchange(question, response);
    dialogueContext.getExchanges().add(exchange);
    return dialogueContextRepository.save(dialogueContext);
  }

  private Exchange createExchange(String question, String response) {
    try {
      var jsonNodeRoot = objectMapper.readTree(response);
      var answer = jsonNodeRoot.path("response").asText();
      var sourceNodes = extractSourceNodes(jsonNodeRoot.get("source_nodes"));
      return new Exchange(question, answer, sourceNodes);
    } catch (JsonProcessingException e) {
      throw new ResponseNotCreatableException(
          String.format("Error parsing JSON response: \"%s\"", response));
    }
  }

  private List<SourceNode> extractSourceNodes(JsonNode sourceNodes) {
    if (sourceNodes == null || !sourceNodes.isArray() || sourceNodes.isEmpty()) {
      return new ArrayList<>();
    }
    return StreamSupport.stream(sourceNodes.spliterator(), false)
        .map(this::createSourceNode)
        .toList();
  }

  private SourceNode createSourceNode(JsonNode sourceNode) {
    return new SourceNode(
        sourceNode.findValue("filename").asText(),
        sourceNode.findValue("text").asText(),
        sourceNode.get("score").asDouble());
  }
}
