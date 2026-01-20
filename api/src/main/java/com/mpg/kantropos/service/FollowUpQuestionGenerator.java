package com.mpg.kantropos.service;

import com.mpg.kantropos.controller.dtos.FollowUpQuestion;
import com.mpg.kantropos.exception.MismatchedExchangeException;
import com.mpg.kantropos.model.SourceNode;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class FollowUpQuestionGenerator {
  private static final int EXCERPT_PREVIEW_LENGTH_LIMIT = 200;

  private final DialogueService dialogueService;
  private final MetadataService metadataService;
  private final RagRedirectService ragRedirectService;

  public FollowUpQuestionGenerator(
      DialogueService dialogueService,
      MetadataService metadataService,
      RagRedirectService ragRedirectService) {
    this.dialogueService = dialogueService;
    this.metadataService = metadataService;
    this.ragRedirectService = ragRedirectService;
  }

  @Transactional
  public List<FollowUpQuestion> getFollowUpQuestions(String dialogueId, Long exchangeId) {
    var dialogue = dialogueService.getDialogue(dialogueId);
    var lastExchange = dialogue.getLastExchange();
    if (!lastExchange.getId().equals(exchangeId)) {
      throw new MismatchedExchangeException(exchangeId);
    }
    var contextSummary = getContextSummary(lastExchange.getSourceNodes());
    return ragRedirectService.getFollowUpQuestions(
        lastExchange.getQuestion(), lastExchange.getAnswer(), contextSummary);
  }

  private String getContextSummary(List<SourceNode> sourceNodes) {
    var orderedSourceNodes =
        sourceNodes.stream()
            .sorted(Comparator.comparingDouble(SourceNode::getScore).reversed())
            .limit(8)
            .toList();
    return IntStream.range(0, orderedSourceNodes.size())
        .mapToObj(
            i -> {
              var sourceNode = orderedSourceNodes.get(i);
              var metadata =
                  metadataService.getMetadata(sourceNode.getFilename(), sourceNode.getCorpus());
              var title = metadata.getTitle() != null ? metadata.getTitle() : "Unknown";
              var excerpt = sourceNode.getExcerpt();
              var preview =
                  excerpt.substring(0, Math.min(excerpt.length(), EXCERPT_PREVIEW_LENGTH_LIMIT));
              var contextSummary = String.format("%d. %s: %s", i + 1, title, preview);
              if (excerpt.length() > EXCERPT_PREVIEW_LENGTH_LIMIT) {
                return contextSummary + "...";
              }
              return contextSummary;
            })
        .collect(Collectors.joining("\n"));
  }
}
