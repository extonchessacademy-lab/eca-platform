Feature: Lesson progress and checkpoint guards (no sign-in needed)

  Background:
    * url baseUrl

  Scenario: progress rejects a bad heartbeat
    Given path 'api', 'lessons', 'any', 'progress'
    And request { positionSec: -5 }
    When method post
    Then status 422
    And match response.error == 'invalid_progress'

  Scenario: progress is closed without sign-in
    Given path 'api', 'lessons', 'any', 'progress'
    And request { positionSec: 12, durationSec: 300 }
    When method post
    Then match [401, 503] contains responseStatus

  Scenario: checkpoint rejects a malformed move
    Given path 'api', 'lessons', 'any', 'checkpoint'
    And request { stepId: 's1', from: 'z9', to: 'e4' }
    When method post
    Then status 422
    And match response.error == 'invalid_answer'

  Scenario: checkpoint is closed without sign-in
    Given path 'api', 'lessons', 'any', 'checkpoint'
    And request { stepId: 's1', from: 'e2', to: 'e4' }
    When method post
    Then match [401, 503] contains responseStatus
