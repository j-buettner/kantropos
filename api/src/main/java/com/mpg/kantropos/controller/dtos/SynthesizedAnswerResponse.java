package com.mpg.kantropos.controller.dtos;

import java.util.Optional;

public record SynthesizedAnswerResponse(String answer, Optional<String> thinking) {}
