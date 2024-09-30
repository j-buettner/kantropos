package com.mpg.kantropos.security.authorizers;

import com.mpg.kantropos.exception.DialogueContextNotFoundException;
import com.mpg.kantropos.repository.DialogueContextRepository;
import org.springframework.stereotype.Service;

@Service
public class DialogueContextAuthorizer {
  private final DialogueContextRepository dialogueContextRepository;

  public DialogueContextAuthorizer(DialogueContextRepository dialogueContextRepository) {
    this.dialogueContextRepository = dialogueContextRepository;
  }

  public boolean canAccess(String userId, String contextId) {
    var dialogueContext =
        dialogueContextRepository
            .findById(contextId)
            .orElseThrow(() -> new DialogueContextNotFoundException(contextId));
    return dialogueContext.getUserId().equals(userId);
  }
}
