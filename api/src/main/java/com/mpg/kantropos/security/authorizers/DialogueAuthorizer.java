package com.mpg.kantropos.security.authorizers;

import com.mpg.kantropos.exception.DialogueNotFoundException;
import com.mpg.kantropos.repository.DialogueRepository;
import org.springframework.stereotype.Service;

@Service
public class DialogueAuthorizer {
  private final DialogueRepository dialogueRepository;

  public DialogueAuthorizer(DialogueRepository dialogueRepository) {
    this.dialogueRepository = dialogueRepository;
  }

  public boolean canAccess(String userId, String dialogueId) {
    var dialogue =
        dialogueRepository
            .findById(dialogueId)
            .orElseThrow(() -> new DialogueNotFoundException(dialogueId));
    return dialogue.getUserId().equals(userId);
  }
}
