async function testLogin() {
  const credentials = {
    email: 'gananthuptm123@gmail.com',
    password: 'Ananthu@7736'
  };

  console.log("Sending login request to backend with:", credentials);

  try {
    const res = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(credentials)
    });

    console.log("Status:", res.status);
    const data = await res.json();
    console.log("Response data:", data);
  } catch (error) {
    console.error("Request failed:", error);
  }
}

testLogin();
