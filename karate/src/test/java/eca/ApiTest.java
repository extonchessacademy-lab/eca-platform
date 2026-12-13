package eca;

import com.intuit.karate.junit5.Karate;

class ApiTest {
  @Karate.Test
  Karate all() {
    return Karate.run("classpath:eca").relativeTo(getClass());
  }
}
