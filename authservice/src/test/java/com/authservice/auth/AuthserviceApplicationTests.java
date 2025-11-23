package com.authservice.auth;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.TestPropertySource;

@SpringBootTest
@TestPropertySource(properties = {"NOTIFICATION_SERVICE_URL=http://localhost:5001"})
class AuthserviceApplicationTests {

	@Test
	void contextLoads() {
	}

}
