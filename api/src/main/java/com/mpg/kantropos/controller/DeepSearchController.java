package com.mpg.kantropos.controller;

import com.mpg.kantropos.controller.dtos.FollowUpQuestion;
import com.mpg.kantropos.security.authorizers.DialogueAuthorizer;
import com.mpg.kantropos.service.FollowUpQuestionGenerator;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class DeepSearchController {

  @SuppressWarnings({"unused", "FieldCanBeLocal"})
  private final DialogueAuthorizer dialogueAuthorizer;

  private final FollowUpQuestionGenerator followUpQuestionGenerator;

  public DeepSearchController(
      DialogueAuthorizer dialogueAuthorizer, FollowUpQuestionGenerator followUpQuestionGenerator) {
    this.dialogueAuthorizer = dialogueAuthorizer;
    this.followUpQuestionGenerator = followUpQuestionGenerator;
  }

  @GetMapping("/dialogues/{dialogueId}/exchanges/{exchangeId}/follow-up-questions")
  @PreAuthorize("@dialogueAuthorizer.canAccess(authentication.getName(), #dialogueId)")
  public ResponseEntity<List<FollowUpQuestion>> getFollowUpQuestions(
      @PathVariable String dialogueId, @PathVariable Long exchangeId) {
    return ResponseEntity.ok()
        .body(followUpQuestionGenerator.getFollowUpQuestions(dialogueId, exchangeId));
  }
}
