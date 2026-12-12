Feature: Health check

  Background:
    * url baseUrl

  Scenario: service reports ok
    Given path 'api', 'health'
    When method get
    Then status 200
    And match response == { status: 'ok', service: 'eca-platform' }
