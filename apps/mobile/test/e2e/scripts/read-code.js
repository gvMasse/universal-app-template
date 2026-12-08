// Reads the verification code that the API sent to Mailpit for output.email.
var search = json(
  http.get('http://localhost:8026/api/v1/search?query=' + encodeURIComponent('to:' + output.email))
    .body
);
var message = json(http.get('http://localhost:8026/api/v1/message/' + search.messages[0].ID).body);
output.code = message.Text.match(/\b\d{6}\b/)[0];
