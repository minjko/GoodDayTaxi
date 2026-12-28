package com.gooddaytaxi.payment.infrastructure.adapter.out;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.gooddaytaxi.payment.application.command.refund.ExternalPaymentCancelCommand;
import com.gooddaytaxi.payment.application.result.payment.ExternalPaymentConfirmResult;
import com.gooddaytaxi.payment.application.result.refund.ExternalPaymentCancelResult;
import com.gooddaytaxi.payment.infrastructure.client.TosspayFeignClient;
import feign.FeignException;
import feign.Request;
import feign.Response;
import feign.RetryableException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.nio.charset.StandardCharsets;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class TossPayClientAdapterMockitoTest {

    private TosspayFeignClient tosspayFeignClient;
    private TossPayClientAdapter adapter;

    @BeforeEach
    void setUp() {
        tosspayFeignClient = mock(TosspayFeignClient.class);
        adapter = new TossPayClientAdapter(tosspayFeignClient, new ObjectMapper());
    }

    @Test
    void 연결이_거부되면_마이너스4로_처리한다() {
        // given
        when(tosspayFeignClient.cancelPayment(anyString(), anyString(), any()))
                .thenThrow(networkError("Connection refused executing POST http://toss/cancel"));

        // when
        ExternalPaymentCancelResult result = adapter.cancelTosspayPayment("PAYMENT_KEY_FAKE_1", "IDEMPOTENCY_KEY_1", new ExternalPaymentCancelCommand("고객 요청"));

        // then
        assertThat(result.success()).isFalse();
        assertThat(result.error().status()).isEqualTo(-4);
        assertThat(result.error().providerMessage()).isEqualTo("Connection refused");
    }

    @Test
    void 연결_시간이_초과되면_마이너스2로_처리한다() {
        // given
        when(tosspayFeignClient.cancelPayment(anyString(), anyString(), any()))
                .thenThrow(networkError("Connect timed out executing POST http://toss/cancel"));

        // when
        ExternalPaymentCancelResult result = adapter.cancelTosspayPayment("PAYMENT_KEY_FAKE_1", "IDEMPOTENCY_KEY_1", new ExternalPaymentCancelCommand("고객 요청"));

        // then
        assertThat(result.success()).isFalse();
        assertThat(result.error().status()).isEqualTo(-2);
        assertThat(result.error().providerMessage()).isEqualTo("Connect timeout");
    }

    @Test
    void 오류_응답이_JSON이_아니면_원문을_남긴다() {
        // given
        when(tosspayFeignClient.getPayment(anyString())).thenThrow(httpError(502, "NOT_JSON"));

        // when
        ExternalPaymentConfirmResult result = adapter.getPayment("PAYMENT_KEY_FAKE_1");

        // then
        assertThat(result.success()).isFalse();
        assertThat(result.error().status()).isEqualTo(502);
        assertThat(result.error().providerMessage()).isEqualTo("Unknown error");
        assertThat(result.error().rawBody()).isEqualTo("NOT_JSON");
    }

    // 테스트 준비용 메서드

    private RetryableException networkError(String message) {
        Request request = Request.create(Request.HttpMethod.POST, "http://toss", Map.of(), null, StandardCharsets.UTF_8, null);
        return new RetryableException(0, message, Request.HttpMethod.POST, (Long) null, request);
    }

    private FeignException httpError(int status, String body) {
        Request request = Request.create(Request.HttpMethod.POST, "http://toss", Map.of(), null, StandardCharsets.UTF_8, null);
        Response response = Response.builder().status(status).request(request).headers(Map.of())
                .body(body, StandardCharsets.UTF_8).build();
        return FeignException.errorStatus("tosspay", response);
    }
}