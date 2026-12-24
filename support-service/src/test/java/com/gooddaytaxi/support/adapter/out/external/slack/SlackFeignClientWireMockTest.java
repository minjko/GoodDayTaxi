package com.gooddaytaxi.support.adapter.out.external.slack;

import com.github.tomakehurst.wiremock.junit5.WireMockExtension;
import com.gooddaytaxi.support.adapter.out.external.slack.dto.SlackMessageAPIRes;
import com.gooddaytaxi.support.adapter.out.external.slack.dto.SlackMessageAlertReq;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.RegisterExtension;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.ImportAutoConfiguration;
import org.springframework.boot.autoconfigure.http.HttpMessageConvertersAutoConfiguration;
import org.springframework.boot.autoconfigure.jackson.JacksonAutoConfiguration;
import org.springframework.cloud.openfeign.EnableFeignClients;
import org.springframework.cloud.openfeign.FeignAutoConfiguration;
import org.springframework.context.annotation.Configuration;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.junit.jupiter.SpringJUnitConfig;

import static com.github.tomakehurst.wiremock.client.WireMock.*;
import static com.github.tomakehurst.wiremock.core.WireMockConfiguration.wireMockConfig;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/**
 * SlackFeignClient로 가짜 Slack 서버(WireMock)에 요청을 전송하고 도착한 요청을 확인하는 테스트
 * - 응답(stub): src/test/resources/mappings/slack-post-message-ok.json
 * - DB, Kafka, RabbitMQ, 진짜 Slack 토큰 불필요
 */
@SpringJUnitConfig(SlackFeignClientWireMockTest.TestConfig.class)
class SlackFeignClientWireMockTest {

    // Feign 관련 설정만 불러오고, 애플리케이션 전체는 띄우지 않음
    @Configuration(proxyBeanMethods = false)
    @EnableFeignClients(clients = SlackFeignClient.class)
    @ImportAutoConfiguration({JacksonAutoConfiguration.class, HttpMessageConvertersAutoConfiguration.class, FeignAutoConfiguration.class})
    static class TestConfig {
    }

    // 비어 있는 포트를 자동으로 골라 runWiremock(8089)과 겹치지 않게 함
    @RegisterExtension // 테스트 전후로 이 서버를 실행 및 종료하도록 JUnit에 맡김
    static WireMockExtension fakeSlack = WireMockExtension.newInstance().options(wireMockConfig().dynamicPort()).build();

    /**
     * Slack 주소를 가짜 서버 주소로 변경
     */
    @DynamicPropertySource
    static void slackProperties(DynamicPropertyRegistry registry) {
        registry.add("slack.api-url", fakeSlack::baseUrl);
        registry.add("slack.bot-token", () -> "test-token");
    }

    @Autowired
    SlackFeignClient slackFeignClient;


    @ParameterizedTest
    @CsvSource({"U_DRIVER_1, 서울역, 강남역", "U_DRIVER_2, 홍대입구역, 잠실역"})
    void 보낸_수신자와_메시지가_Slack_요청에_그대로_담긴다(String slackId, String pickup, String destination) {
        // given
        SlackMessageAlertReq request = SlackMessageAlertReq.builder()
                .channel(slackId)
                .text("출발지: %s, 도착지: %s".formatted(pickup, destination))
                .mrkdwn(true)
                .build();

        // when
        SlackMessageAPIRes response = slackFeignClient.postMessage(request);

        // then: stub 파일의 응답을 받음
        assertThat(response.ok()).isTrue();

        // then: 가짜 서버가 받은 요청의 값 확인
        fakeSlack.verify(1, postRequestedFor(urlEqualTo("/api/chat.postMessage"))
                .withHeader("Authorization", equalTo("Bearer test-token"))
                .withRequestBody(matchingJsonPath("$.channel", equalTo(slackId)))
                .withRequestBody(matchingJsonPath("$.text", containing("출발지: " + pickup)))
                .withRequestBody(matchingJsonPath("$.text", containing("도착지: " + destination))));
    }

    @Test
    void 채널이_없으면_ok_false_응답을_받는다() {
        // given
        fakeSlack.stubFor(post(urlEqualTo("/api/chat.postMessage")).willReturn(okJson("""
                {
                    "ok": false,
                    "error": "channel_not_found"
                }
            """)));

        SlackMessageAlertReq request = SlackMessageAlertReq.builder().channel("U_UNKNOWN").text("테스트").build();

        // when
        SlackMessageAPIRes response = slackFeignClient.postMessage(request);

        // then
        assertThat(response.ok()).isFalse();
        assertThat(response.error()).isEqualTo("channel_not_found");

    }

    @Test
    void Slack이_500을_주면_예외가_발생한다() {
        // given
        fakeSlack.stubFor(post(urlEqualTo("/api/chat.postMessage")).willReturn(aResponse().withStatus(500)));

        SlackMessageAlertReq request = SlackMessageAlertReq.builder().channel("U_DRIVER_1").text("테스트").build();

        // when & then
        assertThatThrownBy(() -> slackFeignClient.postMessage(request)).isInstanceOf(RuntimeException.class).hasMessageContaining("Slack API HTTP Error: " + "500");
    }

    @Test
    void Slack이_429를_주면_RetryAfter_헤더를_준다() {
        // given
        fakeSlack.stubFor(post(urlEqualTo("/api/chat.postMessage")).willReturn(aResponse().withStatus(429).withHeader("Retry-After", "30")));

        SlackMessageAlertReq request = SlackMessageAlertReq.builder().channel("U_DRIVER_1").text("테스트").build();

        // when & then
        assertThatThrownBy(() -> slackFeignClient.postMessage(request)).isInstanceOf(RuntimeException.class).hasMessageContaining("Slack API Rate Limited: retryAfter=30");
    }

    @Test
    void Slack은_헤더_없는_429는_retryAfter를_1로_처리한다() {
        // given
        fakeSlack.stubFor(post(urlEqualTo("/api/chat.postMessage")).willReturn(aResponse().withStatus(429)));

        SlackMessageAlertReq request = SlackMessageAlertReq.builder().channel("U_DRIVER_1").text("테스트").build();

        // when & then
        assertThatThrownBy(() -> slackFeignClient.postMessage(request)).isInstanceOf(RuntimeException.class).hasMessageContaining("Slack API Rate Limited: retryAfter=1");
    }

}
