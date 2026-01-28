package com.mpg.kantropos.controller.dtos;

import java.util.List;

public record DeepSearchRequest(String corpus, List<String> questions) {}
