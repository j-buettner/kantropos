package com.mpg.kantropos.service;

import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.stream.Stream;

public class DialogueContext extends ArrayList<DialogueContext.Exchange> {

  public record Exchange(
      Long exchangeId, String question, String answer, Collection<String> corpora) {}

  public DialogueContext(List<com.mpg.kantropos.model.Exchange> exchanges) {
    super(exchanges.stream().flatMap(DialogueContext::expandExchange).toList());
  }

  private static Stream<DialogueContext.Exchange> expandExchange(
      com.mpg.kantropos.model.Exchange exchange) {
    var parent = Stream.of(toContextExchange(exchange));
    var followUps =
        exchange.getDeepSearch() == null
            ? Stream.<DialogueContext.Exchange>empty()
            : exchange.getDeepSearch().getFollowUps().stream()
                .map(DialogueContext::toContextExchange);
    return Stream.concat(parent, followUps);
  }

  private static DialogueContext.Exchange toContextExchange(
      com.mpg.kantropos.model.Exchange exchange) {
    return new DialogueContext.Exchange(
        exchange.getId(), exchange.getQuestion(), exchange.getAnswer(), exchange.getCorpora());
  }
}
