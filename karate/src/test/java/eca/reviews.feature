Feature: Public review submission (validation only; DB-backed cases run in staging)

  Background:
    * url baseUrl
    * path 'api', 'reviews'

  Scenario: rejects malformed JSON
    Given request 'not json'
    And header Content-Type = 'application/json'
    When method post
    Then status 400

  Scenario Outline: rejects invalid reviews - <case>
    Given request <body>
    When method post
    Then status 422
    And match response.error == 'invalid_review'

    Examples:
      | case             | body |
      | missing consent  | { rating: 5, name: 'A Parent', role: 'Parent', email: 'p@example.com', text: 'Great coaching and my child loves it.', consent: false } |
      | rating too high  | { rating: 6, name: 'A Parent', role: 'Parent', email: 'p@example.com', text: 'Great coaching and my child loves it.', consent: true } |
      | honeypot filled  | { rating: 5, name: 'A Parent', role: 'Parent', email: 'p@example.com', text: 'Great coaching and my child loves it.', consent: true, website: 'x' } |
      | bad email        | { rating: 5, name: 'A Parent', role: 'Parent', email: 'nope', text: 'Great coaching and my child loves it.', consent: true } |
