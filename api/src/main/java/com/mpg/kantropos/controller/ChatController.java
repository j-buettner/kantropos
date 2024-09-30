package com.mpg.kantropos.controller;

import com.mpg.kantropos.controller.dtos.ChatResponse;
import com.mpg.kantropos.exception.DialogueContextNotFoundException;
import com.mpg.kantropos.exception.MetadataNotFoundException;
import com.mpg.kantropos.exception.ResponseNotCreatableException;
import com.mpg.kantropos.security.authorizers.DialogueContextAuthorizer;
import com.mpg.kantropos.service.ChatService;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.HttpServerErrorException;

@RestController
@CrossOrigin(origins = "*")
public class ChatController {

  @SuppressWarnings({"unused", "FieldCanBeLocal"})
  private final DialogueContextAuthorizer dialogueContextAuthorizer;

  private final ChatService chatService;

  public ChatController(DialogueContextAuthorizer dialogueContextAuthorizer, ChatService chatService) {
    this.dialogueContextAuthorizer = dialogueContextAuthorizer;
    this.chatService = chatService;
  }

  @PostMapping("/dialogues")
  public ResponseEntity<ChatResponse> startNewDialogue(@RequestBody String question) {
    var chatResponse = chatService.startNewDialogue(question);
    return ResponseEntity.ok().body(chatResponse);
  }

  @PostMapping("/dialogues/{contextId}/exchanges")
  @PreAuthorize("@dialogueContextAuthorizer.canAccess(authentication.getName(), #contextId)")
  public ResponseEntity<ChatResponse> continueDialogue(
      @PathVariable String contextId, @RequestBody String question) {
    var chatResponse = chatService.continueDialogue(contextId, question);
    return ResponseEntity.ok().body(chatResponse);
  }

  @ExceptionHandler
  public ResponseEntity<String> handleDialogueContextNotFoundException(
      DialogueContextNotFoundException e) {
    return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
  }

  @ExceptionHandler
  public ResponseEntity<String> handleMetadataNotFoundException(MetadataNotFoundException e) {
    return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
  }

  @ExceptionHandler
  public ResponseEntity<String> handleResponseNotCreatableException(
      ResponseNotCreatableException e) {
    return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(e.getMessage());
  }

  @ExceptionHandler
  public ResponseEntity<String> handleHttpServerErrorException(HttpServerErrorException e) {
    return ResponseEntity.status(e.getStatusCode()).body(e.getResponseBodyAsString());
  }

  @ExceptionHandler
  public ResponseEntity<String> handleGenericException(Exception e) {
    return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(e.getMessage());
  }
}
