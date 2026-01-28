package com.mpg.kantropos.service;

import com.mpg.kantropos.controller.dtos.SynthesizedAnswerResponse;
import com.mpg.kantropos.model.Exchange;
import java.util.function.Consumer;

public record DeepSearchListener(
    Consumer<Exchange> onFollowUpAnswerReady,
    Consumer<SynthesizedAnswerResponse> onSynthesizedAnswerReady) {}
