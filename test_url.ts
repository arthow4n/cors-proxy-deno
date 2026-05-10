const url = new URL("http://localhost:8000/https://example.com/foo?bar=baz");
console.log(url.pathname);
console.log(url.search);
console.log(url.pathname.substring(1) + url.search);
