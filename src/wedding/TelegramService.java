package com.wedding;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.util.HtmlUtils;

import java.util.Map;

@Service
public class TelegramService {

    private final RestClient client = RestClient.create("https://api.telegram.org");
    private final String token;
    private final String chatId;

    public TelegramService(@Value("${telegram.bot-token}") String token,
                           @Value("${telegram.chat-id}") String chatId) {
        this.token = token;
        this.chatId = chatId;
    }

    public void sendRsvp(RsvpRequest r) {
        if (token.isBlank() || chatId.isBlank()) {
            throw new IllegalStateException("TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID не заданы");
        }
        StringBuilder sb = new StringBuilder();
        sb.append(r.attending() ? "✅ <b>Придёт</b>\n" : "❌ <b>Не сможет прийти</b>\n");
        sb.append("👤 ").append(esc(r.name())).append('\n');
        if (r.attending()) {
            sb.append("👥 Гостей: ").append(r.guests() == null ? 1 : r.guests()).append('\n');
            if (r.companions() != null && !r.companions().isEmpty()) {
                sb.append("➕ Спутники:\n");
                for (String c : r.companions()) {
                    if (notEmpty(c)) sb.append("   • ").append(esc(c)).append('\n');
                }
            }
            if (notEmpty(r.drinks())) sb.append("🥂 Напитки: ").append(esc(r.drinks())).append('\n');
            if (notEmpty(r.food())) sb.append("🍽 Пожелания: ").append(esc(r.food())).append('\n');
        }
        if (notEmpty(r.message())) sb.append("💬 ").append(esc(r.message())).append('\n');

        client.post()
                .uri("/bot{token}/sendMessage", token)
                .contentType(MediaType.APPLICATION_JSON)
                .body(Map.of("chat_id", chatId, "text", sb.toString(), "parse_mode", "HTML"))
                .retrieve()
                .toBodilessEntity();
    }

    private static boolean notEmpty(String s) { return s != null && !s.isBlank(); }
    private static String esc(String s) { return HtmlUtils.htmlEscape(s.trim(), "UTF-8"); }
}