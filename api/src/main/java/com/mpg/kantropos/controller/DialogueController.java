package com.mpg.kantropos.controller;

import com.mpg.kantropos.controller.dtos.*;
import com.mpg.kantropos.exception.CannotCreatePdfException;
import com.mpg.kantropos.exception.DialogueNotFoundException;
import com.mpg.kantropos.exception.JsonNotCreatableException;
import com.mpg.kantropos.security.authorizers.DialogueAuthorizer;
import com.mpg.kantropos.service.DialogueService;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.List;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.HttpServerErrorException;

@RestController
public class DialogueController {

  @SuppressWarnings({"unused", "FieldCanBeLocal"})
  private final DialogueAuthorizer dialogueAuthorizer;

  private final DialogueService dialogueService;

  public DialogueController(
      DialogueAuthorizer dialogueAuthorizer, DialogueService dialogueService) {
    this.dialogueAuthorizer = dialogueAuthorizer;
    this.dialogueService = dialogueService;
  }

  @PostMapping("/dialogues")
  public ResponseEntity<ExchangeResponse> startNewDialogue(
      @RequestParam String corpus, @RequestBody String question) {
    return ResponseEntity.ok().body(dialogueService.startNewDialogue(question, corpus));
  }

  @PostMapping("/dialogues/{dialogueId}/exchanges")
  @PreAuthorize("@dialogueAuthorizer.canAccess(authentication.getName(), #dialogueId)")
  public ResponseEntity<ExchangeResponse> continueDialogue(
      @PathVariable String dialogueId, @RequestParam String corpus, @RequestBody String question) {
    return ResponseEntity.ok().body(dialogueService.continueDialogue(dialogueId, question, corpus));
  }

  @GetMapping("/dialogues")
  public ResponseEntity<List<DialogueDTO>> getDialogues(Authentication authentication) {
    return ResponseEntity.ok().body(dialogueService.getDialogues(authentication.getName()));
  }

  @GetMapping("/dialogues/{dialogueId}")
  @PreAuthorize("@dialogueAuthorizer.canAccess(authentication.getName(), #dialogueId)")
  public ResponseEntity<ActiveDialogueDTO> getDialogue(@PathVariable String dialogueId) {
    return ResponseEntity.ok().body(dialogueService.getActiveDialogue(dialogueId));
  }

  @GetMapping("/dialogues/{dialogueId}/exchanges/{exchangeId}")
  @PreAuthorize("@dialogueAuthorizer.canAccess(authentication.getName(), #dialogueId)")
  public ResponseEntity<List<ReferenceDTO>> getReferences(
      @PathVariable String dialogueId, @PathVariable Long exchangeId) {
    return ResponseEntity.ok().body(dialogueService.getReferences(dialogueId, exchangeId));
  }

  @GetMapping("/dialogues/{dialogueId}/pdf")
  @PreAuthorize("@dialogueAuthorizer.canAccess(authentication.getName(), #dialogueId)")
  public ResponseEntity<byte[]> getDialoguePdf(@PathVariable String dialogueId) {
    var timestamp = Instant.now();
    var pdf = dialogueService.getDialoguePdf(dialogueId, timestamp);
    var formatter =
        DateTimeFormatter.ofPattern("yyyyMMdd'T'HHmmss").withZone(ZoneId.systemDefault());
    return ResponseEntity.ok()
        .header(
            "Content-Disposition",
            String.format("attachment; filename=kantropos_%s.pdf", formatter.format(timestamp)))
        .contentType(MediaType.APPLICATION_PDF)
        .body(pdf);
  }

  @GetMapping("/dialogues/{dialogueId}/pdf-full")
  @PreAuthorize("@dialogueAuthorizer.canAccess(authentication.getName(), #dialogueId)")
  public ResponseEntity<List<FullExchangeDTO>> getFullDialogue(@PathVariable String dialogueId) {
    return ResponseEntity.ok().body(dialogueService.getFullDialogue(dialogueId));
  }

  @ExceptionHandler
  public ResponseEntity<String> handleDialogueNotFoundException(DialogueNotFoundException e) {
    return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
  }

  @ExceptionHandler
  public ResponseEntity<String> handleJsonNotCreatableException(JsonNotCreatableException e) {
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

  @ExceptionHandler
  public ResponseEntity<String> handleCannotCreatePdfException(CannotCreatePdfException e) {
    return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(e.getMessage());
  }
}
