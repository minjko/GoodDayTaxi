package com.gooddaytaxi.payment.infrastructure.adapter.out;

import com.github.tomakehurst.wiremock.junit5.WireMockExtension;
import com.gooddaytaxi.payment.application.command.payment.ExternalPaymentConfirmCommand;
import com.gooddaytaxi.payment.application.command.refund.ExternalPaymentCancelCommand;
import com.gooddaytaxi.payment.application.result.payment.ExternalPaymentConfirmResult;
import com.gooddaytaxi.payment.application.result.refund.ExternalPaymentCancelResult;
import com.gooddaytaxi.payment.infrastructure.client.TosspayFeignClient;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.RegisterExtension;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.ImportAutoConfiguration;
import org.springframework.boot.autoconfigure.http.HttpMessageConvertersAutoConfiguration;
import org.springframework.boot.autoconfigure.jackson.JacksonAutoConfiguration;
import org.springframework.cloud.openfeign.EnableFeignClients;
import org.springframework.cloud.openfeign.FeignAutoConfiguration;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.junit.jupiter.SpringJUnitConfig;

import static com.github.tomakehurst.wiremock.core.WireMockConfiguration.wireMockConfig;
import static com.github.tomakehurst.wiremock.client.WireMock.*;
import static org.assertj.core.api.Assertions.assertThat;

@SpringJUnitConfig(TossPayClientAdapterWireMockTest.TestConfig.class)
public class TossPayClientAdapterWireMockTest {


    @Configuration(proxyBeanMethods=false)
    @EnableFeignClients(clients=TosspayFeignClient.class)
    @Import(TossPayClientAdapter.class)
    @ImportAutoConfiguration({JacksonAutoConfiguration.class, HttpMessageConvertersAutoConfiguration.class, FeignAutoConfiguration.class})
    static class TestConfig {

    }


    @RegisterExtension
    static WireMockExtension fakeToss = WireMockExtension.newInstance().options(wireMockConfig().dynamicPort()).build();

    @DynamicPropertySource
    static void tossProperties(DynamicPropertyRegistry registry) {
        registry.add("toss.api-url", fakeToss::baseUrl);
        registry.add("toss.secret-key", () -> "test-secret-key");
    }

    @Autowired
    TossPayClientAdapter tossPayClientAdapter;


    @Test void 결제_승인에_성공하면_승인_정보를_돌려준다() {
        // given
        ExternalPaymentConfirmCommand command = new ExternalPaymentConfirmCommand("PAYMENT_KEY_FAKE_1", "ORDER_FAKE_1", 15000L);

        // when
        ExternalPaymentConfirmResult result = tossPayClientAdapter.confirm("IDEMPOTENCY_KEY_1", command);

        // then
        assertThat(result.success()).isTrue();
        assertThat(result.totalAmount()).isEqualTo(15000);
        assertThat(result.provider()).isEqualTo("토스페이");
    }

    @Test void 토스가_승인을_거절하면_실패_결과와_이유를_돌려준다() {
        // given
        fakeToss.stubFor(post(urlEqualTo("/v1/payments/confirm"))
                .willReturn(aResponse()
                        .withStatus(403)
                        .withHeader("Content-Type", "application/json; charset=utf-8")
                        .withBody("""
                                {
                                    "code": "REJECT_CARD_PAYMENT",
                                    "message": "한도초과 혹은 잔액부족으로 결제에 실패했습니다."
                                }
                                """)));
        ExternalPaymentConfirmCommand command = new ExternalPaymentConfirmCommand("PAYMENT_KEY_FAKE_1", "ORDER_FAKE_1", 15000L);

        // when
        ExternalPaymentConfirmResult result = tossPayClientAdapter.confirm("IDEMPOTENCY_KEY_1", command);

        // then
        assertThat(result.success()).isFalse();
        assertThat(result.error().status()).isEqualTo(403);
        assertThat(result.error().providerMessage()).isEqualTo("한도초과 혹은 잔액부족으로 결제에 실패했습니다.");
    }

    @Test
    void 토스_응답이_5초를_넘으면_기다리지_않고_실패로_처리한다() {
        // given
        fakeToss.stubFor(post(urlEqualTo("/v1/payments/confirm")).willReturn(okJson("{}").withFixedDelay(6000)));
        ExternalPaymentConfirmCommand command = new ExternalPaymentConfirmCommand("PAYMENT_KEY_FAKE_1", "ORDER_FAKE_1", 15000L);

        // when
        ExternalPaymentConfirmResult result = tossPayClientAdapter.confirm("IDEMPOTENCY_KEY_1", command);

        // then
        assertThat(result.success()).isFalse();
        assertThat(result.error().status()).isEqualTo(-3);
        assertThat(result.error().providerMessage()).isEqualTo("Read timeout");
    }

    @Test
    void 결제_취소에_성공하면_취소_정보를_돌려준다() {
        // given
        ExternalPaymentCancelCommand command = new ExternalPaymentCancelCommand("고객 요청");

        // when
        ExternalPaymentCancelResult result = tossPayClientAdapter.cancelTosspayPayment("PAYMENT_KEY_FAKE_1", "IDEMPOTENCY_KEY_2", command);

        // then: 받은 결과 확인
        assertThat(result.success()).isTrue();
        assertThat(result.cancelAmount()).isEqualTo(15000L);
        assertThat(result.transactionKey()).isEqualTo("TX_FAKE_1");

        // then: 보낸 요청 확인
        fakeToss.verify(postRequestedFor(urlEqualTo("/v1/payments/PAYMENT_KEY_FAKE_1/cancel"))
                .withHeader("Idempotency-Key", equalTo("IDEMPOTENCY_KEY_2"))
                .withRequestBody(matchingJsonPath("$.cancelReason", equalTo("고객 요청"))));
    }
}
