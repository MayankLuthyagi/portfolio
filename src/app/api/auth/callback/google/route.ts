import { NextRequest, NextResponse } from 'next/server';

/**
 * Google OAuth Callback Handler
 * This endpoint receives the authorization code from Google
 * and displays it to the user
 */
export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams;
    const code = searchParams.get('code');
    const error = searchParams.get('error');

    if (error) {
        return new NextResponse(
            `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Authorization Error</title>
                <style>
                    body {
                        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
                        display: flex;
                        justify-content: center;
                        align-items: center;
                        min-height: 100vh;
                        margin: 0;
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    }
                    .container {
                        background: white;
                        padding: 3rem;
                        border-radius: 12px;
                        box-shadow: 0 10px 40px rgba(0,0,0,0.2);
                        max-width: 500px;
                        text-align: center;
                    }
                    h1 { color: #e53e3e; margin: 0 0 1rem 0; }
                    p { color: #4a5568; line-height: 1.6; }
                    .error { 
                        background: #fff5f5; 
                        border: 1px solid #feb2b2;
                        padding: 1rem;
                        border-radius: 6px;
                        margin-top: 1rem;
                        color: #c53030;
                        font-family: monospace;
                    }
                </style>
            </head>
            <body>
                <div class="container">
                    <h1>❌ Authorization Error</h1>
                    <p>There was an error during authorization:</p>
                    <div class="error">${error}</div>
                    <p style="margin-top: 2rem; font-size: 0.9rem;">
                        Please close this window and try again.
                    </p>
                </div>
            </body>
            </html>
            `,
            {
                status: 400,
                headers: { 'Content-Type': 'text/html' }
            }
        );
    }

    if (!code) {
        return new NextResponse('No authorization code received', { status: 400 });
    }

    return new NextResponse(
        `
        <!DOCTYPE html>
        <html>
        <head>
            <title>Authorization Successful</title>
            <style>
                body {
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    min-height: 100vh;
                    margin: 0;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                }
                .container {
                    background: white;
                    padding: 3rem;
                    border-radius: 12px;
                    box-shadow: 0 10px 40px rgba(0,0,0,0.2);
                    max-width: 600px;
                }
                h1 { 
                    color: #38a169; 
                    margin: 0 0 1rem 0;
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                }
                p { color: #4a5568; line-height: 1.6; }
                .code-box {
                    background: #f7fafc;
                    border: 2px solid #e2e8f0;
                    padding: 1.5rem;
                    border-radius: 8px;
                    margin: 1.5rem 0;
                    position: relative;
                }
                .code {
                    font-family: 'Courier New', monospace;
                    font-size: 0.85rem;
                    word-break: break-all;
                    color: #2d3748;
                    line-height: 1.8;
                }
                .copy-btn {
                    background: #667eea;
                    color: white;
                    border: none;
                    padding: 0.75rem 1.5rem;
                    border-radius: 6px;
                    cursor: pointer;
                    font-size: 1rem;
                    font-weight: 600;
                    transition: all 0.2s;
                    width: 100%;
                    margin-top: 1rem;
                }
                .copy-btn:hover {
                    background: #5a67d8;
                    transform: translateY(-2px);
                    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
                }
                .copy-btn:active {
                    transform: translateY(0);
                }
                .instructions {
                    background: #ebf8ff;
                    border-left: 4px solid #4299e1;
                    padding: 1rem;
                    margin-top: 1.5rem;
                    border-radius: 4px;
                }
                .instructions ol {
                    margin: 0.5rem 0 0 0;
                    padding-left: 1.5rem;
                }
                .instructions li {
                    margin: 0.5rem 0;
                    color: #2c5282;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <h1>
                    <span>✅</span>
                    Authorization Successful!
                </h1>
                <p>Your authorization code has been generated. Copy it and paste it into the terminal.</p>
                
                <div class="code-box">
                    <div class="code" id="authCode">${code}</div>
                    <button class="copy-btn" onclick="copyCode()">
                        📋 Copy Authorization Code
                    </button>
                </div>

                <div class="instructions">
                    <strong>📝 Next Steps:</strong>
                    <ol>
                        <li>Click the button above to copy the code</li>
                        <li>Go back to your terminal</li>
                        <li>Paste the code when prompted</li>
                        <li>Press Enter to complete the setup</li>
                    </ol>
                </div>
            </div>

            <script>
                function copyCode() {
                    const code = document.getElementById('authCode').textContent;
                    navigator.clipboard.writeText(code).then(() => {
                        const btn = document.querySelector('.copy-btn');
                        const originalText = btn.textContent;
                        btn.textContent = '✓ Copied!';
                        btn.style.background = '#38a169';
                        setTimeout(() => {
                            btn.textContent = originalText;
                            btn.style.background = '#667eea';
                        }, 2000);
                    });
                }
                
                // Auto-select code on click
                document.getElementById('authCode').addEventListener('click', function() {
                    const range = document.createRange();
                    range.selectNodeContents(this);
                    const selection = window.getSelection();
                    selection.removeAllRanges();
                    selection.addRange(range);
                });
            </script>
        </body>
        </html>
        `,
        {
            status: 200,
            headers: { 'Content-Type': 'text/html' }
        }
    );
}
