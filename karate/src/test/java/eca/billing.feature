Feature: Checkout and Stripe webhook guards (no Stripe calls needed)

  Background:
    * url baseUrl

  Scenario: checkout rejects an unknown plan
    Given path 'api', 'checkout'
    And form field plan = 'platinum'
    And form field policyAck = 'on'
    When method post
    Then status 422
    And match response.error == 'invalid_plan'

  Scenario: checkout requires the policy acknowledgement
    Given path 'api', 'checkout'
    And form field plan = 'monthly'
    When method post
    Then status 422
    And match response.error == 'policy_not_accepted'

  Scenario: webhook rejects unsigned requests
    Given path 'api', 'stripe', 'webhook'
    And request { id: 'evt_fake', type: 'checkout.session.completed' }
    When method post
    Then status 400
    And match response.error == 'missing_signature'

  Scenario: webhook rejects a forged signature
    Given path 'api', 'stripe', 'webhook'
    And header Stripe-Signature = 't=1,v1=deadbeef'
    And request { id: 'evt_fake', type: 'checkout.session.completed' }
    When method post
    Then match [400, 503] contains responseStatus

  Scenario: video session rejects an unknown course
    Given path 'api', 'video', 'session'
    And request { track: 'expert', level: 'pawn' }
    When method post
    Then status 422
    And match response.error == 'invalid_course'

  Scenario: video session is closed without sign-in or config
    Given path 'api', 'video', 'session'
    And request { track: 'beginner', level: 'pawn' }
    When method post
    Then match [401, 503] contains responseStatus
