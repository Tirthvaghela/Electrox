from datetime import datetime

def generate_election_results_html(election_data, results_data):
    """
    Generate HTML for election results that can be printed as PDF
    """
    
    html = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <title>Election Results - {election_data['title']}</title>
        <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;900&display=swap');
            
            * {{
                margin: 0;
                padding: 0;
                box-sizing: border-box;
            }}
            
            body {{
                font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
                background: linear-gradient(135deg, #14213D 0%, #2E5EAA 100%);
                padding: 40px;
                color: #14213D;
            }}
            
            .container {{
                background: white;
                border-radius: 24px;
                padding: 50px;
                max-width: 1000px;
                margin: 0 auto;
                box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
            }}
            
            .header {{
                text-align: center;
                margin-bottom: 50px;
                padding-bottom: 30px;
                border-bottom: 3px solid #FCA311;
                position: relative;
            }}
            
            .logo-section {{
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 15px;
                margin-bottom: 20px;
            }}
            
            .logo {{
                width: 60px;
                height: 60px;
                background: linear-gradient(135deg, #2E5EAA, #14213D);
                border-radius: 16px;
                display: flex;
                align-items: center;
                justify-content: center;
            }}
            
            .brand-name {{
                font-size: 36px;
                font-weight: 900;
                background: linear-gradient(135deg, #14213D, #2E5EAA);
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
                background-clip: text;
                letter-spacing: -1px;
            }}
            
            .header h1 {{
                color: #14213D;
                margin: 20px 0 10px 0;
                font-size: 28px;
                font-weight: 700;
            }}
            
            .header h2 {{
                color: #2E5EAA;
                margin: 15px 0;
                font-size: 24px;
                font-weight: 600;
            }}
            
            .header p {{
                color: #64748b;
                margin: 8px 0;
                font-size: 14px;
            }}
            
            .timestamp {{
                display: inline-block;
                background: #FFF5E6;
                color: #FCA311;
                padding: 8px 16px;
                border-radius: 20px;
                font-size: 13px;
                font-weight: 600;
                margin-top: 15px;
            }}
            
            .stats {{
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                gap: 20px;
                margin: 40px 0;
            }}
            
            .stat-card {{
                background: linear-gradient(135deg, #F8F9FA 0%, #E9ECEF 100%);
                padding: 30px 20px;
                border-radius: 16px;
                text-align: center;
                border: 2px solid #E5E7EB;
                position: relative;
                overflow: hidden;
            }}
            
            .stat-card::before {{
                content: '';
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                height: 4px;
                background: linear-gradient(90deg, #2E5EAA, #06FFA5);
            }}
            
            .stat-card h3 {{
                margin: 0;
                font-size: 42px;
                font-weight: 900;
                background: linear-gradient(135deg, #14213D, #2E5EAA);
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
                background-clip: text;
            }}
            
            .stat-card p {{
                margin: 10px 0 0 0;
                color: #64748b;
                font-size: 13px;
                font-weight: 600;
                text-transform: uppercase;
                letter-spacing: 0.5px;
            }}
            
            .results {{
                margin-top: 50px;
            }}
            
            .results h2 {{
                color: #14213D;
                font-size: 24px;
                font-weight: 700;
                margin-bottom: 30px;
                padding-bottom: 15px;
                border-bottom: 3px solid #E5E7EB;
                display: flex;
                align-items: center;
                gap: 10px;
            }}
            
            .candidate {{
                background: white;
                border: 2px solid #E5E7EB;
                border-radius: 16px;
                padding: 25px;
                margin: 20px 0;
                display: flex;
                align-items: center;
                gap: 20px;
                transition: all 0.3s;
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
            }}
            
            .candidate.winner {{
                border: 3px solid #FCA311;
                background: linear-gradient(135deg, #FFF5E6 0%, #FFFFFF 100%);
                box-shadow: 0 8px 24px rgba(252, 163, 17, 0.2);
            }}
            
            .rank-badge {{
                width: 60px;
                height: 60px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-weight: 900;
                font-size: 22px;
                flex-shrink: 0;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            }}
            
            .rank-1 {{
                background: linear-gradient(135deg, #FCA311, #FF8C00);
                color: white;
            }}
            
            .rank-2 {{
                background: linear-gradient(135deg, #94A3B8, #64748B);
                color: white;
            }}
            
            .rank-3 {{
                background: linear-gradient(135deg, #CD7F32, #8B4513);
                color: white;
            }}
            
            .rank-other {{
                background: linear-gradient(135deg, #2E5EAA, #14213D);
                color: white;
            }}
            
            .candidate-info {{
                flex: 1;
            }}
            
            .candidate-name {{
                font-size: 20px;
                font-weight: 700;
                color: #14213D;
                margin-bottom: 6px;
            }}
            
            .candidate-email {{
                color: #64748b;
                font-size: 13px;
                margin-bottom: 12px;
            }}
            
            .progress-bar {{
                width: 100%;
                height: 12px;
                background: #E5E7EB;
                border-radius: 6px;
                overflow: hidden;
                position: relative;
            }}
            
            .progress-fill {{
                height: 100%;
                background: linear-gradient(90deg, #2E5EAA, #06FFA5);
                border-radius: 6px;
                transition: width 0.3s;
                box-shadow: 0 2px 8px rgba(46, 94, 170, 0.3);
            }}
            
            .candidate.winner .progress-fill {{
                background: linear-gradient(90deg, #FCA311, #FF8C00);
                box-shadow: 0 2px 8px rgba(252, 163, 17, 0.4);
            }}
            
            .candidate-votes {{
                text-align: right;
                min-width: 120px;
            }}
            
            .vote-count {{
                font-size: 36px;
                font-weight: 900;
                color: #2E5EAA;
                margin-bottom: 4px;
            }}
            
            .candidate.winner .vote-count {{
                color: #FCA311;
            }}
            
            .vote-percentage {{
                color: #64748b;
                font-size: 13px;
                font-weight: 600;
            }}
            
            .footer {{
                margin-top: 60px;
                padding-top: 30px;
                border-top: 3px solid #E5E7EB;
                text-align: center;
            }}
            
            .footer-brand {{
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 12px;
                margin-bottom: 15px;
            }}
            
            .footer-logo {{
                width: 40px;
                height: 40px;
                background: linear-gradient(135deg, #2E5EAA, #14213D);
                border-radius: 10px;
                display: flex;
                align-items: center;
                justify-content: center;
            }}
            
            .footer-brand-name {{
                font-size: 24px;
                font-weight: 900;
                background: linear-gradient(135deg, #14213D, #2E5EAA);
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
                background-clip: text;
            }}
            
            .footer-tagline {{
                color: #64748b;
                font-size: 13px;
                margin: 10px 0;
                font-weight: 600;
            }}
            
            .footer-official {{
                background: linear-gradient(135deg, #14213D, #2E5EAA);
                color: white;
                padding: 12px 24px;
                border-radius: 20px;
                display: inline-block;
                margin-top: 15px;
                font-size: 12px;
                font-weight: 700;
                text-transform: uppercase;
                letter-spacing: 0.5px;
            }}
            
            .icon {{
                width: 32px;
                height: 32px;
                display: inline-block;
                vertical-align: middle;
            }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <div class="logo-section">
                    <div class="logo">
                        <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4"/>
                            <path d="M14 13.12c0 2.38 0 6.38-1 8.88"/>
                            <path d="M17.29 21.02c.12-.6.43-2.3.5-3.02"/>
                            <path d="M2 12a10 10 0 0 1 18-6"/>
                            <path d="M2 16h.01"/>
                            <path d="M21.8 16c.2-2 .131-5.354 0-6"/>
                            <path d="M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2"/>
                            <path d="M8.65 22c.21-.66.45-1.32.57-2"/>
                            <path d="M9 6.8a6 6 0 0 1 9 5.2v2"/>
                        </svg>
                    </div>
                    <div class="brand-name">ELECTROX</div>
                </div>
                <h1>Official Election Results</h1>
                <h2>{election_data['title']}</h2>
                <p>{election_data['description']}</p>
                <div class="timestamp">Generated on {datetime.now().strftime('%B %d, %Y at %I:%M %p')}</div>
            </div>

            <div class="stats">
                <div class="stat-card">
                    <h3>{results_data['total_votes']}</h3>
                    <p>Total Votes Cast</p>
                </div>
                <div class="stat-card">
                    <h3>{results_data['total_voters']}</h3>
                    <p>Eligible Voters</p>
                </div>
                <div class="stat-card">
                    <h3>{((results_data['total_votes'] / results_data['total_voters'] * 100) if results_data['total_voters'] > 0 else 0):.1f}%</h3>
                    <p>Voter Turnout</p>
                </div>
            </div>

            <div class="results">
                <h2>
                    <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="9 11 12 14 22 4"></polyline>
                        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
                    </svg>
                    Candidate Rankings
                </h2>
    """
    
    rank_classes = ["rank-1", "rank-2", "rank-3"]
    rank_numbers = ["1st", "2nd", "3rd"]
    
    for index, candidate in enumerate(results_data['results']):
        rank_class = rank_classes[index] if index < 3 else "rank-other"
        rank_text = rank_numbers[index] if index < 3 else str(index + 1)
        winner_class = "winner" if index == 0 and candidate['votes'] > 0 else ""
        percentage = (candidate['votes'] / results_data['total_votes'] * 100) if results_data['total_votes'] > 0 else 0
        
        html += f"""
                <div class="candidate {winner_class}">
                    <div class="rank-badge {rank_class}">{rank_text}</div>
                    <div class="candidate-info">
                        <div class="candidate-name">{candidate['name']}</div>
                        <div class="candidate-email">{candidate['email']}</div>
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: {percentage}%"></div>
                        </div>
                    </div>
                    <div class="candidate-votes">
                        <div class="vote-count">{candidate['votes']}</div>
                        <div class="vote-percentage">{percentage:.1f}% of votes</div>
                    </div>
                </div>
        """
    
    html += """
            </div>

            <div class="footer">
                <div class="footer-brand">
                    <div class="footer-logo">
                        <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4"/>
                            <path d="M14 13.12c0 2.38 0 6.38-1 8.88"/>
                            <path d="M17.29 21.02c.12-.6.43-2.3.5-3.02"/>
                            <path d="M2 12a10 10 0 0 1 18-6"/>
                            <path d="M2 16h.01"/>
                            <path d="M21.8 16c.2-2 .131-5.354 0-6"/>
                            <path d="M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2"/>
                            <path d="M8.65 22c.21-.66.45-1.32.57-2"/>
                            <path d="M9 6.8a6 6 0 0 1 9 5.2v2"/>
                        </svg>
                    </div>
                    <div class="footer-brand-name">ELECTROX</div>
                </div>
                <div class="footer-tagline">Secure • Transparent • Digital Voting</div>
                <div class="footer-official">Official Election Results Document</div>
            </div>
        </div>
    </body>
    </html>
    """
    
    return html
