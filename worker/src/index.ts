import jwt from '@tsndr/cloudflare-worker-jwt';

export interface Env {
	LINKS: KVNamespace;
	SUPABASE_JWT_SECRET: string;
	SUPABASE_URL: string;
	SUPABASE_ANON_KEY: string;
	GOOGLE_CLIENT_ID: string;
	GOOGLE_CLIENT_SECRET: string;
	RAZORPAY_KEY_ID: string;
	RAZORPAY_KEY_SECRET: string;
}

// Very basic nanoid equivalent since nanoid is ESM only and might be tricky in pure workers sometimes, 
// but we can use crypto.getRandomValues. Actually, let's just implement a simple 6-char generator.
function generateId(length = 6) {
	const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
	let result = '';
	for (let i = 0; i < length; i++) {
		result += chars.charAt(Math.floor(Math.random() * chars.length));
	}
	return result;
}

const corsHeaders = {
	'Access-Control-Allow-Origin': '*',
	'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
	'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export default {
	async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
		const url = new URL(request.url);

		// Handle CORS preflight requests
		if (request.method === 'OPTIONS') {
			return new Response(null, { headers: corsHeaders });
		}

		// Helper to verify JWT via Supabase API (bypasses ECC key verification issues)
		const verifyAuth = async (req: Request) => {
			const authHeader = req.headers.get('Authorization');
			if (!authHeader) return { userId: null, error: 'Missing Authorization header' };
			if (!authHeader.startsWith('Bearer ')) return { userId: null, error: 'Invalid Authorization header format' };
			
			const token = authHeader.split(' ')[1];
			try {
				const res = await fetch('https://ogrburxszfdgnslluxnj.supabase.co/auth/v1/user', {
					headers: { 
						'Authorization': `Bearer ${token}`,
						'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9ncmJ1cnhzemZkZ25zbGx1eG5qIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk5NzY1ODcsImV4cCI6MjA5NTU1MjU4N30.mFVwjnBfASCQoCPElXtZay6vcOAsxIeFFYC2MZMO2SM'
					}
				});
				if (!res.ok) {
					const errorText = await res.text();
					return { userId: null, error: `Supabase API rejected token: ${errorText}` };
				}
				const data = await res.json();
				return { userId: data.id, error: null }; // The user ID
			} catch (e: any) {
				return { userId: null, error: `Auth Fetch Error: ${e.message || 'unknown'}` };
			}
		};

		if (url.pathname === '/api/shorten' && request.method === 'POST') {
			try {
				const { url: targetUrl, alias } = await request.json<{ url: string; alias?: string }>();

				// Validate URL
				let parsedUrl;
				try {
					parsedUrl = new URL(targetUrl);
					if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
						throw new Error('Invalid protocol');
					}
				} catch (e) {
					return new Response(JSON.stringify({ error: 'Invalid URL' }), {
						status: 400,
						headers: { 'Content-Type': 'application/json', ...corsHeaders },
					});
				}

				let shortCode = alias;
				if (alias) {
					// Check if alias exists
					const existing = await env.LINKS.get(alias);
					if (existing) {
						return new Response(JSON.stringify({ error: 'Alias already taken' }), {
							status: 409,
							headers: { 'Content-Type': 'application/json', ...corsHeaders },
						});
					}
				} else {
					// Generate random code, checking for collisions
					for (let i = 0; i < 3; i++) {
						shortCode = generateId();
						const existing = await env.LINKS.get(shortCode);
						if (!existing) break;
					}
				}

				// Check auth
				const { userId } = await verifyAuth(request);
				
				// --- Rate Limiting Logic ---
				if (userId) {
					const plan = await env.LINKS.get(`plan:${userId}`);
					if (plan !== 'pro') {
						const date = new Date();
						const monthKey = `usage:${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}:${userId}`;
						const currentUsageStr = await env.LINKS.get(monthKey);
						let currentUsage = currentUsageStr ? parseInt(currentUsageStr, 10) : 0;
						
						if (currentUsage >= 50) {
							return new Response(JSON.stringify({ error: 'Monthly limit reached (50/50). Wait for the 1st of next month or upgrade to Pro.' }), {
								status: 429,
								headers: { 'Content-Type': 'application/json', ...corsHeaders },
							});
						}
						// Increment Usage
						await env.LINKS.put(monthKey, (currentUsage + 1).toString());
					}
				}
				const createdAt = new Date().toISOString();
				const linkData = { targetUrl: parsedUrl.toString(), createdAt, clicks: 0, userId };

				// --- Expiration Logic ---
				let expirationTtl: number | undefined = undefined;
				if (!userId) {
					expirationTtl = 259200; // 3 days for anonymous
				} else {
					const plan = await env.LINKS.get(`plan:${userId}`);
					if (plan !== 'pro') {
						expirationTtl = 604800; // 7 days for logged-in free users
					}
				}
				const putOptions = expirationTtl ? { expirationTtl } : {};
				
				await env.LINKS.put(shortCode as string, JSON.stringify(linkData), putOptions);

				// If logged in, add to the user's list of links
				if (userId) {
					const userLinksKey = `user_links:${userId}`;
					const existingLinksStr = await env.LINKS.get(userLinksKey);
					const existingLinks = existingLinksStr ? JSON.parse(existingLinksStr) : [];
					
					// Prepend the new link
					existingLinks.unshift({
						shortCode,
						targetUrl: parsedUrl.toString(),
						createdAt,
						clicks: 0
					});
					
					await env.LINKS.put(userLinksKey, JSON.stringify(existingLinks));
				}

				return new Response(JSON.stringify({ shortCode, shortUrl: `${url.origin}/${shortCode}` }), {
					headers: { 'Content-Type': 'application/json', ...corsHeaders },
				});
			} catch (e) {
				return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
					status: 500,
					headers: { 'Content-Type': 'application/json', ...corsHeaders },
				});
			}
		}

		// Get User Links
		if (url.pathname === '/api/links' && request.method === 'GET') {
			try {
				const { userId, error: authError } = await verifyAuth(request);
				if (!userId) {
					return new Response(JSON.stringify({ error: `Unauthorized: ${authError}` }), {
						status: 401,
						headers: { 'Content-Type': 'application/json', ...corsHeaders },
					});
				}

				const userLinksKey = `user_links:${userId}`;
				const linksStr = await env.LINKS.get(userLinksKey);
				const allLinks = linksStr ? JSON.parse(linksStr) : [];
				
				// Filter out links that have physically expired from KV (7 days old for free tier)
				const plan = await env.LINKS.get(`plan:${userId}`);
				const isPro = plan === 'pro';
				const now = new Date().getTime();
				
				const activeLinks = allLinks.filter((link: any) => {
					if (isPro) return true;
					const age = now - new Date(link.createdAt).getTime();
					return age < 604800000; // 7 days in ms
				});
				
				// If we filtered out dead links, update the KV array asynchronously so it doesn't grow forever
				if (activeLinks.length !== allLinks.length) {
					ctx.waitUntil(env.LINKS.put(userLinksKey, JSON.stringify(activeLinks)));
				}

				// Fetch true monthly usage
				const date = new Date();
				const monthKey = `usage:${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}:${userId}`;
				const usageStr = await env.LINKS.get(monthKey);
				const usage = usageStr ? parseInt(usageStr, 10) : 0;

				return new Response(JSON.stringify({
					links: activeLinks,
					usage,
					isPro
				}), {
					headers: { 'Content-Type': 'application/json', ...corsHeaders },
				});
			} catch (e) {
				return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
					status: 500,
					headers: { 'Content-Type': 'application/json', ...corsHeaders },
				});
			}
		}

		// Delete User Link
		if (url.pathname.startsWith('/api/links/') && request.method === 'DELETE') {
			try {
				const shortCode = url.pathname.split('/').pop();
				if (!shortCode) return new Response('Bad Request', { status: 400, headers: corsHeaders });

				const { userId, error: authError } = await verifyAuth(request);
				if (!userId) {
					return new Response(JSON.stringify({ error: `Unauthorized: ${authError}` }), {
						status: 401,
						headers: { 'Content-Type': 'application/json', ...corsHeaders },
					});
				}

				const linkDataStr = await env.LINKS.get(shortCode);
				if (!linkDataStr) {
					return new Response(JSON.stringify({ error: 'Not Found' }), { status: 404, headers: corsHeaders });
				}

				// Optional: Ensure the link belongs to the user
				try {
					const linkData = JSON.parse(linkDataStr);
					if (linkData.userId !== userId) {
						return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403, headers: corsHeaders });
					}
				} catch {
					// Legacy link format parsing
				}

				// 1. Delete from KV
				await env.LINKS.delete(shortCode);

				// 2. Mark as deleted in user's link history array
				const userLinksKey = `user_links:${userId}`;
				const linksStr = await env.LINKS.get(userLinksKey);
				if (linksStr) {
					let userLinks = JSON.parse(linksStr);
					const index = userLinks.findIndex((l: any) => l.shortCode === shortCode);
					if (index !== -1) {
						userLinks[index].deleted = true;
						userLinks[index].deletedAt = new Date().toISOString();
						await env.LINKS.put(userLinksKey, JSON.stringify(userLinks));
					}
				}

				return new Response(JSON.stringify({ success: true }), {
					headers: { 'Content-Type': 'application/json', ...corsHeaders },
				});
			} catch (e) {
				return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
					status: 500,
					headers: { 'Content-Type': 'application/json', ...corsHeaders },
				});
			}
		}

		// Edit User Link (Pro Only)
		if (url.pathname.startsWith('/api/links/') && request.method === 'PUT') {
			try {
				const shortCode = url.pathname.split('/').pop();
				if (!shortCode) return new Response('Bad Request', { status: 400, headers: corsHeaders });

				const { userId, error: authError } = await verifyAuth(request);
				if (!userId) {
					return new Response(JSON.stringify({ error: `Unauthorized: ${authError}` }), {
						status: 401,
						headers: { 'Content-Type': 'application/json', ...corsHeaders },
					});
				}

				// Check if user is Pro
				const plan = await env.LINKS.get(`plan:${userId}`);
				if (plan !== 'pro') {
					return new Response(JSON.stringify({ error: 'Editing links requires a Pro plan' }), {
						status: 403,
						headers: { 'Content-Type': 'application/json', ...corsHeaders },
					});
				}

				const { targetUrl } = await request.json<{ targetUrl: string }>();
				if (!targetUrl) {
					return new Response(JSON.stringify({ error: 'Target URL is required' }), { status: 400, headers: corsHeaders });
				}
				
				// Validate new URL
				let parsedUrl;
				try {
					parsedUrl = new URL(targetUrl);
					if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') throw new Error('Invalid protocol');
				} catch {
					return new Response(JSON.stringify({ error: 'Invalid URL' }), { status: 400, headers: corsHeaders });
				}

				const linkDataStr = await env.LINKS.get(shortCode);
				if (!linkDataStr) {
					return new Response(JSON.stringify({ error: 'Not Found' }), { status: 404, headers: corsHeaders });
				}

				let linkData;
				try {
					linkData = JSON.parse(linkDataStr);
					if (linkData.userId !== userId) {
						return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403, headers: corsHeaders });
					}
				} catch {
					return new Response(JSON.stringify({ error: 'Legacy links cannot be edited' }), { status: 400, headers: corsHeaders });
				}

				// 1. Update in KV
				linkData.targetUrl = parsedUrl.toString();
				// Since Pro never expires, we don't need expirationTtl on PUT.
				await env.LINKS.put(shortCode, JSON.stringify(linkData));

				// 2. Update in user's link history array
				const userLinksKey = `user_links:${userId}`;
				const linksStr = await env.LINKS.get(userLinksKey);
				if (linksStr) {
					let userLinks = JSON.parse(linksStr);
					const index = userLinks.findIndex((l: any) => l.shortCode === shortCode);
					if (index !== -1) {
						userLinks[index].targetUrl = parsedUrl.toString();
						await env.LINKS.put(userLinksKey, JSON.stringify(userLinks));
					}
				}

				return new Response(JSON.stringify({ success: true, targetUrl: parsedUrl.toString() }), {
					headers: { 'Content-Type': 'application/json', ...corsHeaders },
				});
			} catch (e) {
				return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
					status: 500,
					headers: { 'Content-Type': 'application/json', ...corsHeaders },
				});
			}
		}

		// Razorpay Create Order
		if (url.pathname === '/api/create-order' && request.method === 'POST') {
			try {
				const { userId, error: authError } = await verifyAuth(request);
				if (!userId) {
					return new Response(JSON.stringify({ error: `Unauthorized: ${authError}` }), { status: 401, headers: corsHeaders });
				}

				if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) {
					return new Response(JSON.stringify({ error: 'Razorpay keys are not configured on the server.' }), { status: 500, headers: corsHeaders });
				}

				// Create an order via Razorpay REST API
				const authString = btoa(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`);
				
				const response = await fetch('https://api.razorpay.com/v1/orders', {
					method: 'POST',
					headers: {
						'Content-Type': 'application/json',
						'Authorization': `Basic ${authString}`
					},
					body: JSON.stringify({
						amount: 41500, // ₹415.00 in paise
						currency: 'INR',
						receipt: `receipt_${userId}_${Date.now()}`
					})
				});

				if (!response.ok) {
					const errText = await response.text();
					console.error('Razorpay Error:', errText);
					return new Response(JSON.stringify({ error: 'Failed to create order with Razorpay' }), { status: 500, headers: corsHeaders });
				}

				const orderData: any = await response.json();
				
				return new Response(JSON.stringify({ 
					order_id: orderData.id,
					amount: orderData.amount,
					currency: orderData.currency,
					key_id: env.RAZORPAY_KEY_ID
				}), {
					headers: { 'Content-Type': 'application/json', ...corsHeaders },
				});
			} catch (e) {
				return new Response(JSON.stringify({ error: 'Internal Server Error' }), { status: 500, headers: corsHeaders });
			}
		}

		// Razorpay Verify Payment
		if (url.pathname === '/api/verify-payment' && request.method === 'POST') {
			try {
				const { userId, error: authError } = await verifyAuth(request);
				if (!userId) {
					return new Response(JSON.stringify({ error: `Unauthorized: ${authError}` }), { status: 401, headers: corsHeaders });
				}

				if (!env.RAZORPAY_KEY_SECRET) {
					return new Response(JSON.stringify({ error: 'Razorpay secret not configured' }), { status: 500, headers: corsHeaders });
				}

				const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = await request.json<{
					razorpay_order_id: string;
					razorpay_payment_id: string;
					razorpay_signature: string;
				}>();

				if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
					return new Response(JSON.stringify({ error: 'Missing payment details' }), { status: 400, headers: corsHeaders });
				}

				// Verify Signature using Web Crypto API
				const text = `${razorpay_order_id}|${razorpay_payment_id}`;
				const enc = new TextEncoder();
				const key = await crypto.subtle.importKey(
					'raw',
					enc.encode(env.RAZORPAY_KEY_SECRET),
					{ name: 'HMAC', hash: 'SHA-256' },
					false,
					['sign']
				);
				const signatureBuffer = await crypto.subtle.sign('HMAC', key, enc.encode(text));
				const generatedSignature = Array.from(new Uint8Array(signatureBuffer))
					.map((b) => b.toString(16).padStart(2, '0'))
					.join('');

				if (generatedSignature !== razorpay_signature) {
					return new Response(JSON.stringify({ error: 'Invalid payment signature' }), { status: 400, headers: corsHeaders });
				}

				// Signature is valid, upgrade the user!
				await env.LINKS.put(`plan:${userId}`, 'pro');

				return new Response(JSON.stringify({ success: true }), {
					headers: { 'Content-Type': 'application/json', ...corsHeaders },
				});
			} catch (e) {
				return new Response(JSON.stringify({ error: 'Internal Server Error' }), { status: 500, headers: corsHeaders });
			}
		}

		// Resolve Link API (For smooth frontend redirection without page bounce)
		if (url.pathname.startsWith('/api/resolve/') && request.method === 'GET') {
			const shortCode = url.pathname.split('/').pop();
			if (!shortCode) return new Response('Bad Request', { status: 400, headers: corsHeaders });

			const linkDataStr = await env.LINKS.get(shortCode);
			if (linkDataStr) {
				let targetUrl = '';
				let linkData: any = null;
				try {
					linkData = JSON.parse(linkDataStr);
					targetUrl = linkData.targetUrl;
				} catch {
					targetUrl = linkDataStr; // Legacy format
				}

				// Increment click asynchronously
				if (linkData) {
					linkData.clicks = (linkData.clicks || 0) + 1;
					const updateClick = async () => {
						await env.LINKS.put(shortCode, JSON.stringify(linkData));
						if (linkData.userId) {
							const userLinksKey = `user_links:${linkData.userId}`;
							const userLinksStr = await env.LINKS.get(userLinksKey);
							if (userLinksStr) {
								let userLinks = JSON.parse(userLinksStr);
								const index = userLinks.findIndex((l: any) => l.shortCode === shortCode);
								if (index !== -1) {
									userLinks[index].clicks = linkData.clicks;
									await env.LINKS.put(userLinksKey, JSON.stringify(userLinks));
								}
							}
						}
					};
					ctx.waitUntil(updateClick());
				}

				return new Response(JSON.stringify({ targetUrl }), {
					status: 200,
					headers: { 'Content-Type': 'application/json', ...corsHeaders },
				});
			}

			return new Response(JSON.stringify({ error: 'Not Found' }), {
				status: 404,
				headers: { 'Content-Type': 'application/json', ...corsHeaders },
			});
		}



		// Refresh Google Token API
		if (url.pathname === '/api/refresh-token' && request.method === 'POST') {
			try {
				const body: any = await request.json();
				if (!body.refresh_token) {
					return new Response(JSON.stringify({ error: 'Missing refresh_token' }), { status: 400, headers: corsHeaders });
				}

				if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
					return new Response(JSON.stringify({ error: 'Server not configured with Google secrets' }), { status: 500, headers: corsHeaders });
				}

				const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
					method: 'POST',
					headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
					body: new URLSearchParams({
						client_id: env.GOOGLE_CLIENT_ID,
						client_secret: env.GOOGLE_CLIENT_SECRET,
						refresh_token: body.refresh_token,
						grant_type: 'refresh_token',
					}).toString(),
				});

				const data = await tokenResponse.json();

				if (!tokenResponse.ok) {
					return new Response(JSON.stringify({ error: data.error_description || 'Failed to refresh token' }), { status: tokenResponse.status, headers: corsHeaders });
				}

				return new Response(JSON.stringify({ access_token: data.access_token }), {
					status: 200,
					headers: { 'Content-Type': 'application/json', ...corsHeaders },
				});
			} catch (err) {
				return new Response(JSON.stringify({ error: 'Internal Server Error' }), { status: 500, headers: corsHeaders });
			}
		}

		// Handle Direct Redirects (Fallback if accessed directly via Worker URL)
		if (request.method === 'GET' && url.pathname !== '/' && !url.pathname.startsWith('/api')) {
			const shortCode = url.pathname.slice(1); // Remove leading slash
			const linkDataStr = await env.LINKS.get(shortCode);

			if (linkDataStr) {
				// Handle legacy string values vs new JSON object values
				let targetUrl = '';
				try {
					const linkData = JSON.parse(linkDataStr);
					targetUrl = linkData.targetUrl;
				} catch {
					targetUrl = linkDataStr; // Fallback for legacy links that are just raw strings
				}

				// Update click counter asynchronously (not waiting for it to finish)
				let linkData: any = null;
				try {
					linkData = JSON.parse(linkDataStr);
				} catch {}
				
				if (linkData) {
					linkData.clicks = (linkData.clicks || 0) + 1;
					const updateClick = async () => {
						await env.LINKS.put(shortCode, JSON.stringify(linkData));
						if (linkData.userId) {
							const userLinksKey = `user_links:${linkData.userId}`;
							const userLinksStr = await env.LINKS.get(userLinksKey);
							if (userLinksStr) {
								let userLinks = JSON.parse(userLinksStr);
								const index = userLinks.findIndex((l: any) => l.shortCode === shortCode);
								if (index !== -1) {
									userLinks[index].clicks = linkData.clicks;
									await env.LINKS.put(userLinksKey, JSON.stringify(userLinks));
								}
							}
						}
					};
					ctx.waitUntil(updateClick());
				}

				return Response.redirect(targetUrl, 302);
			}

			// Redirect dead links to the fancy 404 page on the frontend
			return Response.redirect('https://shrynkly.vercel.app/not-found', 302);
		}

		return new Response('URL Shortener API', { headers: corsHeaders });
	},
};
