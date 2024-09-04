package com.mpg.kantropos.service;

import org.apache.commons.text.StringEscapeUtils;
import org.springframework.stereotype.Service;

@Service
public class HtmlDecoder {
  
  public String doubleUnescapeHtml(String input) {
    var firstDecode = StringEscapeUtils.unescapeHtml4(input);
    return StringEscapeUtils.unescapeHtml4(firstDecode);
  }
}
