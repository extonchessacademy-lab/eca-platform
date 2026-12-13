function fn() {
  var baseUrl = karate.properties['baseUrl'] || java.lang.System.getenv('BASE_URL') || 'http://localhost:3000';
  return { baseUrl: baseUrl };
}
