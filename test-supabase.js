async function test() {
  const token = 'fake-token';
  const res = await fetch('https://ogrburxszfdgnslluxnj.supabase.co/auth/v1/user', {
    headers: { 
      'Authorization': `Bearer ${token}`,
      'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9ncmJ1cnhzemZkZ25zbGx1eG5qIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk5NzY1ODcsImV4cCI6MjA5NTU1MjU4N30.mFVwjnBfASCQoCPElXtZay6vcOAsxIeFFYC2MZMO2SM'
    }
  });
  console.log('Status:', res.status);
  const text = await res.text();
  console.log('Body:', text);
}
test();
