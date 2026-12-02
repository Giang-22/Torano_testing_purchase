package com.quy.toranoshop.chatbot.service;

import java.util.HashSet;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public final class GroundedNumberValidator {

    private static final Pattern NUMBER = Pattern.compile("\\d+(?:[.,]\\d+)*");

    private GroundedNumberValidator() {}

    public static boolean containsOnlyKnownNumbers(String answer, String trustedSource) {
        Set<String> known = numbersIn(trustedSource);
        String response = answer == null ? "" : answer;
        Matcher claims = NUMBER.matcher(response);
        while (claims.find()) {
            if (isListOrdinal(response, claims.start(), claims.end())) continue;
            if (!known.contains(canonical(claims.group()))) return false;
        }
        return true;
    }

    private static boolean isListOrdinal(String text, int start, int end) {
        int lineStart = text.lastIndexOf('\n', Math.max(0, start - 1)) + 1;
        String prefix = text.substring(lineStart, start).replace("**", "").replace("__", "").trim();
        if (!prefix.isEmpty()) return false;
        String suffix = text.substring(end);
        if (suffix.startsWith(".")) suffix = suffix.substring(1);
        else if (suffix.startsWith(")")) suffix = suffix.substring(1);
        else return false;
        suffix = suffix.replaceFirst("^(\\*\\*|__)", "");
        return suffix.startsWith(" ") || suffix.startsWith("\t");
    }

    private static Set<String> numbersIn(String source) {
        Set<String> numbers = new HashSet<>();
        Matcher matcher = NUMBER.matcher(source == null ? "" : source);
        while (matcher.find()) numbers.add(canonical(matcher.group()));
        return numbers;
    }

    private static String canonical(String value) {
        return value.replace(".", "").replace(",", "");
    }
}
