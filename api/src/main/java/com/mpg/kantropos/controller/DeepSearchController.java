package com.mpg.kantropos.controller;

import com.mpg.kantropos.controller.dtos.DeepSearchRequest;
import com.mpg.kantropos.controller.dtos.FollowUpQuestion;
import com.mpg.kantropos.security.authorizers.DialogueAuthorizer;
import com.mpg.kantropos.service.DeepSearchListener;
import com.mpg.kantropos.service.DeepSearchRunner;
import com.mpg.kantropos.service.FollowUpQuestionGenerator;
import com.mpg.kantropos.service.ResponseCreator;
import java.io.IOException;
import java.util.List;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@RestController
public class DeepSearchController {
  private final Long LLM_TIMEOUT = 60000L;

  @SuppressWarnings({"unused", "FieldCanBeLocal"})
  private final DialogueAuthorizer dialogueAuthorizer;

  private final FollowUpQuestionGenerator followUpQuestionGenerator;
  private final DeepSearchRunner deepSearchRunner;
  private final ResponseCreator responseCreator;

  public DeepSearchController(
      DialogueAuthorizer dialogueAuthorizer,
      FollowUpQuestionGenerator followUpQuestionGenerator,
      DeepSearchRunner deepSearchRunner,
      ResponseCreator responseCreator) {
    this.dialogueAuthorizer = dialogueAuthorizer;
    this.followUpQuestionGenerator = followUpQuestionGenerator;
    this.deepSearchRunner = deepSearchRunner;
    this.responseCreator = responseCreator;
  }

  @GetMapping("/dialogues/{dialogueId}/exchanges/{exchangeId}/follow-up-questions")
  @PreAuthorize("@dialogueAuthorizer.canAccess(authentication.getName(), #dialogueId)")
  public ResponseEntity<List<FollowUpQuestion>> getFollowUpQuestions(
      @PathVariable String dialogueId, @PathVariable Long exchangeId) {
    return ResponseEntity.ok()
        .body(followUpQuestionGenerator.getFollowUpQuestions(dialogueId, exchangeId));
  }

  @PostMapping(
      value = "/dialogues/{dialogueId}/exchanges/{exchangeId}/deep-search",
      produces = MediaType.TEXT_EVENT_STREAM_VALUE)
  @PreAuthorize("@dialogueAuthorizer.canAccess(authentication.getName(), #dialogueId)")
  public SseEmitter startDeepSearch(
      @PathVariable String dialogueId,
      @PathVariable Long exchangeId,
      @RequestBody DeepSearchRequest request) {
    var emitter = new SseEmitter(request.questions().size() * LLM_TIMEOUT * 2 + LLM_TIMEOUT * 3);
    deepSearchRunner
        .run(dialogueId, exchangeId, request, deepSearchListener(emitter, dialogueId))
        .whenComplete(
            (unused, throwable) -> {
              if (throwable != null) {
                emitter.completeWithError(throwable);
              } else {
                emitter.complete();
              }
            });
    return emitter;
  }

  private DeepSearchListener deepSearchListener(SseEmitter emitter, String dialogueId) {
    return new DeepSearchListener(
        exchange ->
            sendEvent(
                emitter,
                "follow-up-question-answer",
                responseCreator.createFollowUpExchangeResponse(dialogueId, exchange)),
        answer -> sendEvent(emitter, "synthesized-answer", answer));
  }

  private void sendEvent(SseEmitter emitter, String name, Object data) {
    try {
      emitter.send(SseEmitter.event().name(name).data(data));
    } catch (IOException | IllegalStateException ignored) {
    }
  }
}
