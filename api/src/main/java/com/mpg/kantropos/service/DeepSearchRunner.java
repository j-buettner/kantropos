package com.mpg.kantropos.service;

import com.mpg.kantropos.controller.dtos.DeepSearchRequest;
import com.mpg.kantropos.controller.dtos.ExchangeDTO;
import com.mpg.kantropos.model.Exchange;
import java.util.List;
import java.util.concurrent.CompletableFuture;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DeepSearchRunner {

  private final DialogueService dialogueService;
  private final RagRedirectService ragRedirectService;
  private final DeepSearchRecorder deepSearchRecorder;

  public DeepSearchRunner(
      DialogueService dialogueService,
      RagRedirectService ragRedirectService,
      DeepSearchRecorder deepSearchRecorder) {
    this.dialogueService = dialogueService;
    this.ragRedirectService = ragRedirectService;
    this.deepSearchRecorder = deepSearchRecorder;
  }

  @Async
  @Transactional
  public CompletableFuture<Void> run(
      String dialogueId,
      Long exchangeId,
      DeepSearchRequest deepSearchRequest,
      DeepSearchListener deepSearchListener) {
    var dialogue = dialogueService.getDialogue(dialogueId);
    var exchange = dialogueService.getIfLatestExchange(dialogue, exchangeId);
    deepSearchRecorder.initializeDeepSearch(exchangeId);
    var context = dialogue.getExchanges().stream().map(ExchangeDTO::new).toList();
    var followUps =
        answerFollowUpQuestions(exchangeId, deepSearchRequest, deepSearchListener, context);
    createSynthesizedAnswer(deepSearchListener, exchange, followUps);
    return CompletableFuture.completedFuture(null);
  }

  private void createSynthesizedAnswer(
      DeepSearchListener deepSearchListener, Exchange exchange, List<Exchange> followUps) {
    var synthesizedAnswer =
        ragRedirectService.synthesizeAnswer(
            exchange.getQuestion(), exchange.getAnswer(), getFollowUpContext(followUps));
    deepSearchRecorder.saveSynthesizedAnswer(
        exchange.getId(), synthesizedAnswer.answer(), synthesizedAnswer.thinking());
    deepSearchListener.onSynthesizedAnswerReady().accept(synthesizedAnswer);
  }

  private List<Exchange> answerFollowUpQuestions(
      Long exchangeId,
      DeepSearchRequest deepSearchRequest,
      DeepSearchListener deepSearchListener,
      List<ExchangeDTO> context) {
    return deepSearchRequest.questions().stream()
        .map(
            question -> {
              var followUp =
                  dialogueService.createNewExchange(question, deepSearchRequest.corpus(), context);
              var savedFollowUp = deepSearchRecorder.saveFollowUp(exchangeId, followUp);
              deepSearchListener.onFollowUpAnswerReady().accept(savedFollowUp);
              return savedFollowUp;
            })
        .toList();
  }

  private String getFollowUpContext(List<Exchange> followUps) {
    return IntStream.range(0, followUps.size())
        .mapToObj(
            i -> {
              var exchange = followUps.get(i);
              var followUpNumber = i + 1;

              var question = exchange.getQuestion() == null ? "" : exchange.getQuestion();
              var answer = exchange.getAnswer() == null ? "" : exchange.getAnswer();

              return """
            Follow-up Question %d: %s
            Answer %d: %s
            """
                  .formatted(followUpNumber, question, followUpNumber, answer)
                  .trim();
            })
        .collect(Collectors.joining("\n"))
        .trim();
  }
}
