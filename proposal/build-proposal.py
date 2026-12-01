import base64, pathlib, subprocess

HERE = pathlib.Path(__file__).resolve().parent
OUT = 'JAZ_ECT_website_proposal'

logo = base64.b64encode((HERE / 'jaz-logo.png').read_bytes()).decode()
wave = (HERE / 'wave_path.txt').read_text().strip()

RED='#EE2722'; INK='#231F20'; C1='#73CFEB'; C2='#5286C8'; NAVY='#22404F'; RULE='#d5d5d5'

def waveblock(band_mm):
    return f'''<div class="wavewrap"><svg viewBox="0 -6 1000 30" preserveAspectRatio="none">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="0">
<stop offset="0" stop-color="{C1}"/><stop offset="1" stop-color="{C2}"/></linearGradient></defs>
<path d="{wave} L 1000,24 L 0,24 Z" fill="url(#g)"/>
<path d="{wave}" fill="none" stroke="{NAVY}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>
</svg></div><div class="band" style="height:{band_mm}mm"></div>'''

def page(body, n):
    return f'''<section class="page">
<div class="content">{body}</div>
{waveblock(21)}
<div class="foot"><span>www.jaz.com.au</span><span>{n}</span></div>
</section>'''

cover = f'''<section class="page cover">
<img class="logo" src="data:image/png;base64,{logo}" alt="JAZ">
<div class="covertext">
<div class="ct1">New Website Proposal</div>
<div class="ct2">Environmental Clean Technologies</div>
<div class="ct3">November 2026</div>
</div>
{waveblock(74)}
<div class="cfoot"><span>passion in every pixel<sup>&reg;</sup></span><span>www.jaz.com.au</span></div>
</section>'''

P=[]

P.append('''<h2>Summary</h2>
<p>Erik&rsquo;s final build for the new ECT website is complete: ten pages, with the copy, images, video and styling all done. What remains is turning it into a working website that ECT can update itself, connected to the live ASX data.</p>
<p>We can build it two ways, and we are offering both for the same fixed price so the choice can be made on what suits ECT best rather than on cost:</p>
<ul>
<li><b>WordPress</b>, the platform the current site runs on</li>
<li><b>Next.js</b>, a modern platform we already use for other ASX-listed clients</li>
</ul>
<p>Either way, ECT gets the same website, the same live share price and announcements, and an easy way to edit content after go-live. Our recommendation is Next.js, for the reasons on the next page.</p>
<table class="sum">
<tr><td class="lbl">Build</td><td>New ECT website, WordPress or Next.js</td><td class="num">$4,800.00</td></tr>
<tr><td class="lbl">Hosting</td><td>Either platform</td><td class="num">$29.00 / month</td></tr>
</table>
<h2 class="sec2">What&rsquo;s Included</h2>
<ol>
<li><b>All ten pages</b> from Erik&rsquo;s build: Home, MXenes, Defence, PFAS, Platform, About, Investors, Contact, Legacy Technologies and Privacy, with the MXene hero animation and the Defence and PFAS videos.</li>
<li><b>ECT&rsquo;s SVG logo</b> in place of the PNG, so it stays sharp on every screen.</li>
<li><b>Live ASX data from WebLink</b>: the share price on the Investors page, and announcements on the Home and Investors pages, updating automatically with the full announcement history.</li>
<li><b>Investor documents</b>: reports, governance documents and AGM papers carried over from the current site and linked on the Investors page.</li>
<li><b>Announcements by email</b>: ECT&rsquo;s existing Mailchimp account connected to the &ldquo;Get announcements by email&rdquo; button and a sign-up in the footer.</li>
<li><b>Content editing</b>: page text, images, the milestone timeline, partners and documents all editable by ECT, with a short how-to.</li>
<li><b>Redirects</b> from the current site&rsquo;s page addresses, so existing links and search results keep working.</li>
<li><b>Testing and launch</b>: desktop and mobile browsers, page speed and accessibility basics, then go-live with no downtime.</li>
</ol>''')

P.append('''<h2>Why We Recommend Next.js</h2>
<p>WordPress powers a large share of the web, which is exactly what makes it a target. Most of its security problems come from plugins, and every plugin needs updating, licensing and checking month after month. The current ECT site has needed regular attention for this reason.</p>
<p>Next.js works differently. The public website is a set of fast, pre-built pages with no login, database or plugins exposed to the internet. Content is edited in a separate, secure editor and published to the site.</p>
<table class="data wide">
<tr><th></th><th>WordPress</th><th>Next.js</th></tr>
<tr><td><b>Security</b></td><td>Login page, database and plugins on the public site, so regular patching is essential</td><td>Nothing on the public site to log in to or exploit</td></tr>
<tr><td><b>Maintenance</b></td><td>Monthly WordPress, theme and plugin updates</td><td>Occasional updates, far less often</td></tr>
<tr><td><b>Speed</b></td><td>Pages built on each visit, sped up with caching</td><td>Pages pre-built and served instantly</td></tr>
<tr><td><b>Licences</b></td><td>Paid plugins renewed each year</td><td>None needed</td></tr>
<tr><td><b>Editing</b></td><td>wp-admin, which ECT already knows</td><td>Our own editor with live preview, already in use on client sites</td></tr>
<tr><td><b>Who uses it</b></td><td>The current ECT site</td><td>Our newer ASX-listed client sites</td></tr>
</table>
<p>The main reason to stay on WordPress is familiarity, as ECT&rsquo;s team already knows wp-admin. Our editor is simple to pick up, and the how-to and a short walkthrough are included.</p>
<h2 class="sec2">Editing Content After Go-live</h2>
<p>On both platforms, announcements and the share price update on their own. ECT can edit page text and images, add timeline milestones and partners, upload documents and create new pages from the existing layouts without coming back to us. New layouts or section types are something we would add.</p>
<p>On WordPress, changes show as soon as they are saved. On Next.js, they show about a minute after publishing, with a live preview before that.</p>''')

P.append('''<h2>Hosting</h2>
<p>Hosting is $29.00 per month excluding GST on either platform, replacing ECT&rsquo;s current hosting.</p>
<ul>
<li>Australian servers we manage directly</li>
<li>SSL certificates issued and renewed automatically</li>
<li>Daily backups held offsite</li>
<li>Uptime monitoring</li>
</ul>
<p>If ECT chooses WordPress, we strongly recommend adding our monthly maintenance plan, because WordPress needs regular updates to stay secure. The plan covers updates, security patches, monitoring and an hour of small changes each month, at $290.00 per month excluding GST with hosting included. Next.js does not need a monthly plan, and any changes can be done as needed.</p>
<h2 class="sec2">Costs</h2>
<table class="cost">
<tr><td class="lbl">Build</td><td>New ECT website from Erik&rsquo;s final build, on WordPress or Next.js, as described in this proposal.</td><td class="num">$4,800.00</td></tr>
<tr><td class="lbl">Hosting</td><td>Either platform. Billed monthly, no lock-in.</td><td class="num">$29.00 / month</td></tr>
<tr><td class="lbl">Maintenance plan</td><td>Recommended for WordPress. Includes hosting.</td><td class="num">$290.00 / month</td></tr>
</table>
<p class="note">Any work outside this scope is charged at $160.00 per hour excluding GST and agreed with you first. All prices quoted are excluding GST.</p>
<h2 class="sec2">Terms and Conditions:</h2>
<p>The build is a fixed price based on Erik&rsquo;s final build (November 2026) and the scope in this proposal, excluding GST. It includes one round of revisions after ECT reviews the site before launch. Design changes beyond that build, new pages or sections, and migrating the current site&rsquo;s older news, media and research posts are outside this scope and will be quoted separately before any further work proceeds. Any Mailchimp subscription costs remain with ECT&rsquo;s account. Hosting and the maintenance plan are billed monthly in advance and may be cancelled at any time.</p>''')

P.append('''<h2>What Happens Next</h2>
<ol>
<li><b>ECT&rsquo;s choice of platform</b>, WordPress or Next.js.</li>
<li><b>Go ahead on the build.</b> We will confirm a launch date once we start.</li>
<li><b>Whether ESG needs its own page.</b> The current site has one and Erik&rsquo;s build does not. We can quote it as a small addition.</li>
<li><b>Confirmation that the current site&rsquo;s other pages can be redirected</b> rather than carried over: the older technology, project and use-case pages (now covered by Legacy Technologies), the presentations archive, and the news, media and research posts.</li>
</ol>
<h2 class="sec2">Why JAZ?</h2>
<p>We have looked after ECT&rsquo;s website for years and know its content, its ASX feeds and its history. We build and run websites for a number of ASX-listed companies, on both WordPress and Next.js, so whichever ECT chooses, it is a platform we support every day.</p>''')

def sec2(h):
    return h.replace('<h2>','<h2 class="sec2">',1)

pages = cover + '\n'.join(page(b, i+2) for i,b in enumerate(P))

css = f'''
@page {{ size: A4 portrait; margin: 0; }}
* {{ margin:0; padding:0; box-sizing:border-box; }}
html,body {{ -webkit-print-color-adjust:exact; print-color-adjust:exact; }}
body {{ font-family:"Avenir Next","Avenir","Museo Sans","Segoe UI",Helvetica,Arial,sans-serif;
  color:{INK}; font-size:9.5pt; line-height:1.36; }}
.page {{ position:relative; width:210mm; height:297mm; overflow:hidden;
  page-break-after:always; background:#fff; }}
.page:last-child {{ page-break-after:auto; }}
.content {{ position:absolute; left:19.5mm; top:24mm; width:160mm; }}
h2 {{ color:{RED}; font-size:11.5pt; font-weight:600; margin-bottom:2.2mm; letter-spacing:.005em; }}
h2.sec2 {{ margin-top:9mm; }}
h2 .cont {{ color:#9a9a9a; font-weight:400; font-size:9.5pt; }}
h3 {{ font-size:9.5pt; font-weight:600; margin:5.5mm 0 1.6mm; color:{INK}; }}
h3.first {{ margin-top:2mm; }}
p {{ margin-bottom:2.6mm; }}
p.note {{ color:#6d6a6a; font-size:8.6pt; margin-top:3mm; }}
p.hrs {{ color:{RED}; font-weight:600; margin-bottom:3mm; }}
p.price {{ color:{RED}; font-weight:600; margin:3.5mm 0 2.6mm; }}
b {{ font-weight:600; }}
ul,ol {{ margin:0 0 2.6mm 6.5mm; }}
li {{ margin-bottom:1.5mm; padding-left:1.5mm; }}
table {{ border-collapse:collapse; width:100%; margin:3.5mm 0 2mm; }}
table.wide {{ width:160mm; }}
td,th {{ vertical-align:top; padding:1.6mm 3mm 1.6mm 0; }}
.sum {{ border-top:.4pt solid {RULE}; border-bottom:.4pt solid {RULE}; }}
.sum td {{ padding:2.1mm 3mm 2.1mm 0; }}
.sum .lbl {{ font-weight:600; width:24mm; }}
.sum .num {{ text-align:right; white-space:nowrap; width:30mm; }}
.sum tr.tot td {{ border-top:.4pt solid {RULE}; font-weight:600; }}
.cost {{ border-top:.4pt solid {RULE}; border-bottom:.4pt solid {RULE}; }}
.cost .lbl {{ font-weight:600; width:30mm; padding-right:3mm; }}
.cost td:nth-child(2) {{ padding-right:4mm; }}
.cost tr.tot td {{ border-top:.4pt solid {RULE}; font-weight:600; }}
.cost td {{ padding:2.4mm 0 2.4mm 0; }}
.cost .num {{ text-align:right; white-space:nowrap; width:36mm; padding-left:6mm; }}
.data th {{ font-weight:600; text-align:left; border-bottom:.4pt solid {RULE};
  padding-bottom:1.4mm; font-size:8.8pt; }}
.data td {{ font-size:8.8pt; border-bottom:.4pt solid #ececec; }}
.data tr:last-child td {{ border-bottom:none; }}
.wavewrap {{ position:absolute; left:0; right:0; bottom:21mm; height:2.6mm; line-height:0; }}
.cover .wavewrap {{ bottom:74mm; }}
.wavewrap svg {{ display:block; width:100%; height:100%; }}
.band {{ position:absolute; left:0; right:0; bottom:0;
  background:linear-gradient(90deg,{C1} 0%,{C2} 100%); }}
.foot {{ position:absolute; left:19.5mm; right:19.5mm; bottom:7.5mm;
  display:flex; justify-content:space-between; color:#fff; font-size:8.4pt; }}
.cfoot {{ position:absolute; left:19.5mm; right:19.5mm; bottom:57mm;
  display:flex; justify-content:space-between; color:#fff; font-size:10pt; }}
.cfoot sup {{ font-size:6pt; vertical-align:super; }}
.cover .logo {{ position:absolute; left:166.6mm; top:20mm; width:23.2mm; height:23.2mm; }}
.covertext {{ position:absolute; left:19.5mm; top:92mm; }}
.ct1 {{ font-size:15.5pt; font-weight:600; line-height:1.28; }}
.ct2 {{ font-size:15.5pt; font-weight:400; line-height:1.28; }}
.ct3 {{ color:{RED}; font-size:9.5pt; font-weight:600; margin-top:3.2mm; }}
'''

html = f'<!doctype html><html><head><meta charset="utf-8"><title>ECT New Website Proposal</title><style>{css}</style></head><body>{pages}</body></html>'
(HERE / f'{OUT}.html').write_text(html)
print(f'wrote {OUT}.html', len(html), 'bytes,', len(P)+1, 'pages')

chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
subprocess.run([chrome, '--headless=new', '--disable-gpu', '--no-pdf-header-footer',
    f'--print-to-pdf={HERE / (OUT + ".pdf")}', f'file://{HERE / (OUT + ".html")}'],
    check=True, capture_output=True)
print(f'wrote {OUT}.pdf')
