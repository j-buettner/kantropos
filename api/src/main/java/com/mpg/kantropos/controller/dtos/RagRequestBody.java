package com.mpg.kantropos.controller.dtos;

import com.mpg.kantropos.service.DialogueContext;
import java.util.List;

public record RagRequestBody(
    String question, String corpus, List<DialogueContext.Exchange> context) {}
