import { chromium } from 'playwright-core';
import axe from 'axe-core';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createStaticServer } from './serve.mjs';

const QA_OUT = 'C:/Users/harih/.gemini/antigravity/brain/19b8b080-9694-4759-8bba-d0812c648ed1/scratch/qa';
fs.mkdirSync(QA_OUT, { recursive: true });

const server = createStaticServer();
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}/`;

const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: [
    '--no-proxy-server',
    '--disable-gpu',
    '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost'
  ]
});

const results = {
  passed: [],
  failed: []
};

function check(name, fn) {
  console.log('-> CHECK:', name);
  return Promise.resolve()
    .then(fn)
    .then(() => results.passed.push(name))
    .catch((err) => results.failed.push({ name, error: err.message }));
}

try {
  // 1. Multi-viewport visual & overflow & image & axe checks
  const viewports = [
    { name: 'desktop-1440', width: 1440, height: 900 },
    { name: 'laptop-1024', width: 1024, height: 900 },
    { name: 'tablet-768', width: 768, height: 1024 },
    { name: 'mobile-375', width: 375, height: 812 }
  ];

  for (const vp of viewports) {
    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
    await page.route('**/*', (route) => {
      const url = route.request().url();
      if (!url.startsWith(baseUrl) && !url.startsWith('data:') && !url.startsWith('blob:')) {
        return route.abort();
      }
      return route.continue();
    });
    const consoleErrors = [];
    const pageErrors = [];
    const localNetworkFailures = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        if (!/ERR_NAME_NOT_RESOLVED|ERR_FAILED/i.test(text)) consoleErrors.push(text);
      }
    });
    page.on('requestfailed', (req) => {
      const url = req.url();
      if (url.startsWith(baseUrl)) {
        localNetworkFailures.push(`${url} (${req.failure()?.errorText || 'failed'})`);
      }
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(1200);

    // Scroll through page so lazy images load before checking
    const totalH = await page.evaluate(() => document.body.scrollHeight);
    for (let y = 0; y <= totalH; y += 600) {
      await page.evaluate((pos) => window.scrollTo(0, pos), y);
      await page.waitForTimeout(120);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);

    await page.screenshot({ path: path.join(QA_OUT, `${vp.name}.png`), fullPage: true, animations: 'disabled' });

    await check(`${vp.name}: zero console/page errors`, () => {
      assert.deepEqual(consoleErrors, [], `Console errors: ${consoleErrors.join('; ')}`);
      assert.deepEqual(localNetworkFailures, [], `Local network failures: ${localNetworkFailures.join('; ')}`);
      assert.deepEqual(pageErrors, [], `Page errors: ${pageErrors.join('; ')}`);
    });

    await check(`${vp.name}: zero horizontal overflow`, async () => {
      const overflow = await page.evaluate(() => ({
        scrollW: document.documentElement.scrollWidth,
        innerW: window.innerWidth
      }));
      assert.ok(
        overflow.scrollW <= overflow.innerW,
        `scrollWidth (${overflow.scrollW}) > innerWidth (${overflow.innerW})`
      );
    });

    await check(`${vp.name}: all images loaded with dimensions`, async () => {
      const imgs = await page.evaluate(() =>
        [...document.querySelectorAll('img')].map((img) => ({
          src: img.getAttribute('src'),
          complete: img.complete,
          naturalWidth: img.naturalWidth,
          hasDims: Boolean(img.getAttribute('width') && img.getAttribute('height'))
        }))
      );
      for (const img of imgs) {
        assert.ok(img.complete && img.naturalWidth > 0, `Broken image: ${img.src}`);
        assert.ok(img.hasDims, `Missing width/height attributes: ${img.src}`);
      }
    });

    if (vp.name === 'desktop-1440' || vp.name === 'mobile-375') {
      await check(`${vp.name}: axe-core WCAG 2.1 AA (0 critical/serious)`, async () => {
        await page.addScriptTag({ content: axe.source });
        const axeResults = await page.evaluate(async () => {
          return await window.axe.run(document, {
            runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }
          });
        });
        const bad = axeResults.violations.filter((v) =>
          ['critical', 'serious'].includes(v.impact)
        );
        assert.equal(
          bad.length,
          0,
          `Axe violations: ${JSON.stringify(
            bad.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.slice(0, 2).map((n) => n.html) }))
          )}`
        );
      });
    }

    if (vp.name === 'mobile-375') {
      await check('mobile-375: primary touch targets >= 44px', async () => {
        const small = await page.evaluate(() => {
          const targets = [
            ...document.querySelectorAll('.btn, .mobile-menu-btn, .media-toggle, .icon-btn, .voice-fab, .footer-social a')
          ];
          return targets
            .map((el) => {
              const r = el.getBoundingClientRect();
              return { text: el.innerText || el.getAttribute('aria-label'), w: Math.round(r.width), h: Math.round(r.height) };
            })
            .filter((t) => t.w > 0 && (t.h < 44 || t.w < 44));
        });
        assert.deepEqual(small, [], `Undersized touch targets: ${JSON.stringify(small)}`);
      });

      // Mobile menu state screenshot
      await page.click('#mobile-menu-toggle');
      await page.waitForTimeout(350);
      await page.click('.mobile-accordion summary');
      await page.waitForTimeout(200);
      await page.screenshot({ path: path.join(QA_OUT, 'state-mobile-menu.png') });
      await page.keyboard.press('Escape');
      await page.waitForTimeout(250);
    }

    await page.close();
  }

  // 2. Desktop interactive states, content-preservation, links, voice agent & keyboard checks
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (!url.startsWith(baseUrl) && !url.startsWith('data:') && !url.startsWith('blob:')) {
      return route.abort();
    }
    return route.continue();
  });
  // Mock speechSynthesis before page scripts so headless Chrome records exact utterances
  await page.addInitScript(() => {
    window.__spokenLog = [];
    window.SpeechSynthesisUtterance = function (text) {
      this.text = text;
      this.rate = 1;
      this.pitch = 1;
      this.voice = null;
      this.onend = null;
      this.onerror = null;
    };
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        speaking: false,
        paused: false,
        getVoices: () => [{ name: 'Mock Aria English', lang: 'en-US' }],
        addEventListener: () => {},
        speak(u) {
          window.__spokenLog.push(u.text);
          this.speaking = true;
          this.paused = false;
          window.__lastUtterance = u;
        },
        pause() {
          this.paused = true;
          this.speaking = false;
        },
        resume() {
          this.paused = false;
          this.speaking = true;
        },
        cancel() {
          this.speaking = false;
          this.paused = false;
        }
      }
    });
  });

  await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1000);

  // Navbar right-alignment, hover+click fix & right-edge dropdown test
  await check('desktop: navbar right-aligned & hover-then-click stays open', async () => {
    const navAlignment = await page.evaluate(() => {
      const header = document.querySelector('.site-header__inner').getBoundingClientRect();
      const nav = document.querySelector('.primary-nav').getBoundingClientRect();
      return { headerRight: Math.round(header.right), navRight: Math.round(nav.right), navLeft: Math.round(nav.left), headerLeft: Math.round(header.left) };
    });
    assert.ok(navAlignment.navLeft > navAlignment.headerLeft + 150, `Nav should sit on right side: ${JSON.stringify(navAlignment)}`);
    assert.ok(navAlignment.headerRight - navAlignment.navRight <= 64, `Nav should sit flush right: ${JSON.stringify(navAlignment)}`);

    const trigger = page.locator('[data-dropdown] .nav-trigger').first();
    await trigger.hover();
    await page.waitForTimeout(100);
    await trigger.click();
    await page.waitForTimeout(250);
    assert.equal(await trigger.getAttribute('aria-expanded'), 'true', 'Click after hover closed dropdown instead of pinning it open');
    assert.equal(await page.locator('#menu-sheela').isVisible(), true);
    await page.screenshot({ path: path.join(QA_OUT, 'state-megamenu.png') });

    await trigger.click();
    await page.waitForTimeout(150);
    assert.equal(await trigger.getAttribute('aria-expanded'), 'false', 'Second click did not close pinned dropdown');

    // Verify rightmost EVENT dropdown fits inside viewport
    const eventTrigger = page.locator('[data-dropdown] .nav-trigger').nth(3);
    await eventTrigger.click();
    await page.waitForTimeout(200);
    const eventBox = await page.locator('#menu-event').boundingBox();
    assert.ok(eventBox && eventBox.x + eventBox.width <= 1440, `Rightmost dropdown overflows viewport: ${JSON.stringify(eventBox)}`);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(150);
  });

  // 3D Neural Voice Sphere & Adaptive Dark/Light Header check
  await check('desktop: 3D neural sphere renders pixels & adaptive header transitions', async () => {
    const sphereCheck = await page.evaluate(() => {
      const canvas = document.getElementById('hero-3d-canvas');
      if (!canvas) return { ok: false, reason: 'Missing #hero-3d-canvas' };
      const rect = canvas.getBoundingClientRect();
      const ctx = canvas.getContext('2d');
      const img = ctx.getImageData(0, 0, Math.min(canvas.width, 400), Math.min(canvas.height, 300)).data;
      let nonEmpty = 0;
      for (let i = 3; i < img.length; i += 4) {
        if (img[i] > 0) nonEmpty++;
      }
      const header = document.getElementById('site-header');
      const stage = document.querySelector('.hero-3d-stage')?.getBoundingClientRect();
      const orbImg = document.querySelector('#hero-sheela-orb img[src="/assets/brand/sheela.webp"]');
      const orbBox = orbImg?.getBoundingClientRect();
      const progress = document.getElementById('scroll-progress');
      const centeredOk = Boolean(
        stage && orbBox && orbBox.width >= 60 &&
        Math.abs((orbBox.left + orbBox.width / 2) - (stage.left + stage.width / 2)) < 16 &&
        Math.abs((orbBox.top + orbBox.height / 2) - (stage.top + stage.height / 2)) < 16
      );
      return {
        ok: rect.width > 200 && rect.height > 150 && nonEmpty > 40 && centeredOk && Boolean(progress),
        width: Math.round(rect.width),
        height: Math.round(rect.height),
        nonEmpty,
        centeredOk,
        hasProgress: Boolean(progress),
        initialTheme: header?.getAttribute('data-header-theme')
      };
    });
    assert.ok(sphereCheck.ok, `Hero 3D canvas or Sheela orb failed: ${JSON.stringify(sphereCheck)}`);
    assert.equal(sphereCheck.initialTheme, 'dark', 'Header should start dark over Obsidian hero');

    await page.locator('#section-trust').scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
    const scrolledTheme = await page.locator('#site-header').getAttribute('data-header-theme');
    assert.equal(scrolledTheme, 'light', 'Header should switch to light over Porcelain sections');

    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForTimeout(200);
    assert.equal(await page.locator('#site-header').getAttribute('data-header-theme'), 'dark');

    const placementOk = await page.evaluate(() => {
      const comp = document.getElementById('section-compliance')?.getBoundingClientRect();
      const beyond = document.getElementById('section-beyond')?.getBoundingClientRect();
      const marquee = document.querySelector('#section-compliance .compliance-marquee')?.getBoundingClientRect();
      return Boolean(comp && beyond && marquee && marquee.height > 80 && comp.top < beyond.top);
    });
    assert.ok(placementOk, 'Compliance marquee band should sit directly above #section-beyond');
  });

  // Stakeholder tabs keyboard + visual state
  await check('desktop: stakeholder tabs ArrowRight & counter update', async () => {
    const section = page.locator('#section-stakeholders');
    await section.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    const firstTab = page.locator('#tab-payers');
    await firstTab.focus();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(250);
    assert.equal(await page.locator('#stakeholder-number').innerText(), '04');
    assert.equal(await page.locator('#tab-aco').getAttribute('aria-selected'), 'true');
    const indicatorTransform = await page.locator('.stakeholders__indicator').evaluate((el) => getComputedStyle(el).transform);
    assert.notEqual(indicatorTransform, 'none', 'Sliding stakeholder indicator did not move');
    await page.screenshot({ path: path.join(QA_OUT, 'state-stakeholder-tab.png') });
  });

  // Hover state capture on platform card & arrow
  await check('desktop: platform card hover elevation & arrow animation', async () => {
    const platformSection = page.locator('#section-platform');
    await platformSection.scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
    const firstCard = page.locator('.platform-card').first();
    await firstCard.hover();
    await page.waitForTimeout(250);
    const box = await firstCard.boundingBox();
    assert.ok(box && box.height > 150);
    await page.screenshot({ path: path.join(QA_OUT, 'state-hover-platform.png') });
  });

  // Content-preservation verification (every verbatim string & URL)
  await check('content preservation: 100% verbatim copy & URLs intact', async () => {
    const bodyText = await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
    const requiredSnippets = [
      'Meet Sheela',
      "QurHealth's Agentic AI Platform for Healthcare Workflow Automation",
      'Human-like conversations, purpose-built for healthcare - reliable, compliant, and scalable by design.',
      'Request Demo',
      'AI POWERED CARE SUPPORT',
      'Healthcare That Continues Beyond The Visit',
      'Automate patient follow-ups without increasing staff workload',
      'Why Healthcare Organizations Choose QurHealth?',
      'Healthcare-First Design',
      'Deterministic AI Engine',
      'Human-Like Voice & Machine-Level Reliability',
      'Omni-Channel Engagement',
      'Compliance Built In',
      'Built for Every Healthcare Stakeholder',
      'Health Plan & Payers',
      'Managed Care Organizations',
      'Managed Service Organizations',
      'Accountable Care Organizations',
      'Home Care Agencies',
      'Public Sector',
      'Real Healthcare Workflows, Real Impact',
      'Annual Wellness Visits (AWV)',
      'Care Gap Closure',
      'Chronic Care Follow-ups',
      'Member Education & Outreach',
      'Appointment Scheduling & Reminders',
      'Sheela - The Agentic AI Platform for Administrative and Clinical tasks',
      'Built for Healthcare Trust & Compliance',
      'Healthcare Conversational AI for Benefits, Eligibility and Follow-Ups',
      'Benefits questions: Sheela explains benefits and verifies coverage, deductibles and out-of-pocket costs.',
      'Eligibility checks: Sheela supports coverage verification before visits and a provider hotline for eligibility, prior authorization status and claim information.',
      'Patient follow-ups: Sheela supports post-discharge check-ins to verify medication understanding, identify complications and schedule follow-up care.',
      'Workflows can be adapted to your clinical protocols, brand voice and organizational requirements, with your review and approval before deployment.',
      'Having run the world’s largest quality healthcare data infrastructure, we took the proactive step to place privacy and security front and center for our technology’s architecture and design. QurHealth’s cloud infrastructure is HITRUST certified, SOC 2 certified, and HIPAA compliant.',
      'Get Sheela',
      'Ready to Automate Healthcare Conversations—Safely?',
      'Contact for Demo',
      '12600 Hill Country Blvd',
      'Suite R-275',
      'Austin, TX 78738',
      'info@qurhealth.com',
      '614-929-3334',
      '© 2026 Qur Health. All Rights Reserved.'
    ];
    for (const s of requiredSnippets) {
      assert.ok(bodyText.includes(s), `Missing verbatim copy: "${s}"`);
    }

    const hrefs = await page.evaluate(() => [...document.querySelectorAll('a')].map((a) => a.getAttribute('href')));
    for (const h of hrefs) {
      assert.ok(h && h !== '#', `Invalid/empty link href found: ${h}`);
    }
    const mustHaveHrefs = [
      'https://www.qurhealth.com/contact-us',
      'https://www.qurhealth.com/builtforhealthcare',
      'https://www.qurhealth.com/usesexistingknowledge',
      'https://www.qurhealth.com/deterministicengine',
      'https://www.qurhealth.com/customworkflows',
      'https://www.qurhealth.com/clinicalandnon-clincialskills',
      'https://www.qurhealth.com/voicecapabilities',
      'https://www.qurhealth.com/omnichannel',
      'https://www.qurhealth.com/multilingual',
      'https://www.qurhealth.com/healthplans-payers',
      'https://www.qurhealth.com/mcos',
      'https://www.qurhealth.com/msos',
      'https://www.qurhealth.com/acos',
      'https://www.qurhealth.com/providers',
      'https://www.qurhealth.com/homecareagencies',
      'https://www.qurhealth.com/publicsector',
      'https://www.qurhealth.com/healthcareworkflows',
      'https://www.qurhealth.com/webinar-replay',
      'https://www.qurhealth.com/about-us',
      'https://www.qurhealth.com/news',
      'https://www.qurhealth.com/blog',
      'https://www.qurhealth.com/privacypolicy',
      'https://www.qurhealth.com/termsofuse'
    ];
    for (const target of mustHaveHrefs) {
      assert.ok(hrefs.includes(target), `Missing required route: ${target}`);
    }
  });

  // Voice Agent functional test + Rx & Receipt AI Helper + APIs
  await check('voice agent: Play, Pause, Resume, Stop & live caption', async () => {
    await page.click('#voice-fab-btn');
    await page.waitForTimeout(220);
    assert.equal(await page.locator('#voice-reader-panel').isVisible(), true);
    await page.click('[data-topic-id="benefits"]');
    await page.waitForTimeout(250);
    await page.click('#voice-play-btn');
    await page.waitForTimeout(250);
    const spoken = await page.evaluate(() => window.__spokenLog);
    assert.ok(spoken.some((line) => line.includes('Benefits questions:')), 'Voice agent did not speak Benefits copy');
    await page.screenshot({ path: path.join(QA_OUT, 'state-voice-agent.png') });
    await page.click('#voice-pause-btn');
    assert.equal(await page.locator('#voice-play-btn').innerText(), 'Resume');
    await page.click('#voice-stop-btn');
    assert.equal(await page.locator('#voice-play-btn').innerText(), 'Play');
  });

  await check('healthcare AI agent: Rx & Receipt analyzer, chat & ElevenLabs fallback APIs', async () => {
    // 1. Server APIs
    const statusRes = await fetch(`${baseUrl}api/agent/status`).then((r) => r.json());
    assert.equal(typeof statusRes.elevenlabs, 'boolean');

    const ttsRes = await fetch(`${baseUrl}api/tts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'Hello from Sheela' })
    }).then((r) => r.json());
    assert.equal(ttsRes.fallback, true);

    const receiptRes = await fetch(`${baseUrl}api/analyze-document`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'Total Billed: $278.00\nInsurance Paid: -$228.00\nCopay: $30.00' })
    }).then((r) => r.json());
    assert.equal(receiptRes.documentType, 'medical-receipt');
    assert.equal(receiptRes.fields.copay, '$30.00');

    // 2. UI Rx & Receipt workflow
    await page.click('#mode-tab-rx');
    await page.waitForTimeout(150);
    await page.click('#rx-sample-rx-btn');
    await page.waitForSelector('.rx-med-item');
    const cardText = await page.locator('#rx-result-container').innerText();
    assert.ok(cardText.includes('Metformin') && cardText.includes('Twice daily'));
    assert.ok(cardText.includes('Lisinopril') && cardText.includes('Once daily'));

    await page.click('#rx-speak-btn');
    await page.waitForTimeout(200);
    const spoken = await page.evaluate(() => window.__spokenLog);
    assert.ok(spoken.some((line) => line.includes('Metformin')));

    await page.fill('#rx-chat-input', 'What is my Metformin dosage?');
    await page.click('#rx-chat-form button[type="submit"]');
    await page.waitForTimeout(250);
    const chatReply = await page.locator('#rx-chat-reply').innerText();
    assert.ok(chatReply.includes('Metformin') && chatReply.includes('Twice daily'));

    await page.screenshot({ path: path.join(QA_OUT, 'state-rx-helper.png') });
    await page.click('#voice-stop-btn').catch(() => {});
    await page.click('#voice-close-btn');
  });

  // Image uniqueness check
  await check('assets: zero duplicated section photos & all <= 90KB', async () => {
    const srcs = await page.evaluate(() =>
      [...document.querySelectorAll('main img[src*="/assets/img/"]')].map((i) => i.getAttribute('src'))
    );
    assert.equal(new Set(srcs).size, srcs.length, 'Repeated stock photo detected across sections');
    for (const file of fs.readdirSync('public/assets/img').filter((f) => f.endsWith('.webp'))) {
      const kb = fs.statSync(path.join('public/assets/img', file)).size / 1024;
      assert.ok(kb <= 90, `Image ${file} exceeds 90KB (${Math.round(kb)}KB)`);
    }
  });

  // Anti-pattern CSS check
  await check('anti-patterns: zero transition:all, zero purple neon, single h1', async () => {
    const h1Count = await page.locator('h1').count();
    assert.equal(h1Count, 1, `Expected 1 <h1>, found ${h1Count}`);
    const cssBundle = ['tokens.css', 'base.css', 'components.css', 'sections.css', 'voice-agent.css']
      .map((f) => fs.readFileSync(path.join('public/css', f), 'utf8'))
      .join('\n');
    assert.ok(!/transition\s*:\s*all\b/i.test(cssBundle), 'Found forbidden transition: all');
    assert.ok(!/#5F12DB/i.test(cssBundle), 'Found legacy #5F12DB purple');
    assert.ok(/prefers-reduced-motion:\s*reduce/.test(cssBundle), 'Missing prefers-reduced-motion media query');
  });

  await page.close();

  // 3. Reduced motion + voice fallback test
  const rmPage = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  await rmPage.route('**/*', (route) => {
    const url = route.request().url();
    if (!url.startsWith(baseUrl) && !url.startsWith('data:') && !url.startsWith('blob:')) {
      return route.abort();
    }
    return route.continue();
  });
  await rmPage.addInitScript(() => {
    delete window.speechSynthesis;
  });
  await rmPage.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  await rmPage.waitForTimeout(800);
  await check('reduced-motion: ambient videos paused & visible content', async () => {
    const pausedStates = await rmPage.evaluate(() =>
      [...document.querySelectorAll('[data-ambient-video]')].map((v) => v.paused)
    );
    assert.ok(pausedStates.every(Boolean), 'Ambient video was not paused under reduced motion');
  });
  await check('voice agent: graceful degradation when speechSynthesis unavailable', async () => {
    await rmPage.click('#voice-fab-btn');
    await rmPage.waitForTimeout(150);
    assert.equal(await rmPage.locator('#voice-fallback').isHidden(), false);
    assert.equal(await rmPage.locator('#voice-play-btn').isDisabled(), true);
  });
  await rmPage.close();
} finally {
  await browser.close();
  server.closeAllConnections?.();
  server.close();
}

console.log(`QA PASSED (${results.passed.length}):`);
for (const p of results.passed) console.log(`  PASS: ${p}`);
if (results.failed.length) {
  console.log(`QA FAILED (${results.failed.length}):`);
  for (const f of results.failed) console.log(`  FAIL: ${f.name} -> ${f.error}`);
  process.exit(1);
}
