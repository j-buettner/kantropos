package com.mpg.kantropos.service;

import com.mpg.kantropos.controller.dtos.ChatResponse;
import com.mpg.kantropos.exception.DialogueContextNotFoundException;
import com.mpg.kantropos.repository.DialogueContextRepository;
import jakarta.transaction.Transactional;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Service
public class ChatService {
  private static final String RAG_URL = "http://rag:8000/chat";

  private final RestTemplate restTemplate;
  private final DialogueContextRepository dialogueContextRepository;
  private final DialogueContextService dialogueContextService;
  private final ChatResponseCreator chatResponseCreator;

  public ChatService(
      DialogueContextRepository dialogueContextRepository,
      DialogueContextService dialogueContextService,
      ChatResponseCreator chatResponseCreator) {
    this.dialogueContextRepository = dialogueContextRepository;
    this.dialogueContextService = dialogueContextService;
    this.chatResponseCreator = chatResponseCreator;
    this.restTemplate = new RestTemplate();
  }

  @Transactional
  public ChatResponse startNewDialogue(String question) {
    restTemplate.postForEntity(RAG_URL + "/reset", null, String.class);
    var response = getResponse(question);
    var dialogueContext = dialogueContextService.createDialogueContext(question, response.getBody());
    return chatResponseCreator.createChatResponse(dialogueContext);
  }

  @Transactional
  public ChatResponse continueDialogue(String contextId, String question) {
    var dialogueContext =
        dialogueContextRepository
            .findById(contextId)
            .orElseThrow(() -> new DialogueContextNotFoundException(contextId));
    var response = getResponse(question);
    var updatedDialogueContext =
        dialogueContextService.updateDialogueContext(dialogueContext, question, response.getBody());
    return chatResponseCreator.createChatResponse(updatedDialogueContext);
  }

  private ResponseEntity<String> getResponse(String content) {
    var headers = new HttpHeaders();
    headers.setContentType(MediaType.APPLICATION_JSON);
    headers.setAcceptCharset(Collections.singletonList(StandardCharsets.UTF_8));
    var entity = new HttpEntity<>(content, headers);
    return restTemplate.postForEntity(RAG_URL, entity, String.class);
  }
}
