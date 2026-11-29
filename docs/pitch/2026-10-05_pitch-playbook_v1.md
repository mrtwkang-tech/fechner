# Fechner 5-Minute Pitch Playbook (v1)

> 두 개의 덱과 같이 쓰는 문서. 덱 자체에도 슬라이드마다 대본(speaker notes)이 들어 있다.
>
> - 투자자용 7장 · `docs/decks/2026-10-05_fechner-pitch-7_v1.html`
> - 빌더(엔지니어 · CTO · 창업자)용 7장 · `docs/decks/2026-10-05_fechner-pitch-nerd_v1.html`
>
> 덱을 열고 **N** = 슬라이드 아래에 대본 보기, **S** = 발표자 창(대본 + 다음 슬라이드 + 5:00 타이머), **P** = 발표 모드.

---

## 0. 한 줄 (One-liner)

| 길이 | 문장 |
|---|---|
| 5단어 | **Daily care between psychiatric visits.** |
| 1문장 | **Fechner measures each depression patient against their own baseline, gets one small step done every day with an AI companion and a room of five peers who share their doctor, and hands the doctor a 30-second summary before the visit.** |
| 마무리 문장 | **The time between visits, measured against each person's usual.** |

*one-liner = 한 문장 요약. 질문받았을 때 이 1문장을 그대로 말할 수 있어야 한다.*

---

## 1. 5분 안에 무엇을 보여 줘야 하나 — 설계 원리

### 핵심 개념: "wrapper 테스트"를 통과하는 순서

딥테크 VC(*deeptech VC = 기술 깊이에 베팅하는 투자자*)와 SF 엔지니어가 머릿속으로 돌리는 질문은 하나다.

> **"이 회사에서 LLM을 다른 LLM으로 바꾸면 뭐가 남나?"**

남는 게 없으면 wrapper(*포장지 = 남의 모델 위에 UI만 얹은 것*)다. Fechner는 남는 것이 세 가지다.

1. **측정 규약 (measurement protocol)** — 언제 숫자가 진짜인지 판단하는 규칙. 8주 고정 기준선, Qn 척도, 커버리지 70% 게이트, 약물 변경을 이벤트로 처리하는 것, 2개 축이 동의해야 "변화"로 인정하는 것.
2. **폐루프 데이터 (closed-loop data)** — 매일의 한 걸음(개입)과 다음 날 결과가 짝지어진, 사람별 데이터. 측정만 한 회사(Mindstrong)에는 개입 라벨이 없었고, 대화만 한 회사(Woebot)에는 측정이 없었다.
3. **의원 단위 방 (clinic-level rooms)** — 같은 의사의 환자 5–6명. 한 의원에서 환자가 늘수록 방이 좋아지는 지역 네트워크 효과(*local network effect*).

LLM은 **말하고, 정해진 항목을 뽑는 일**만 한다. **숫자는 절대 LLM이 만들지 않는다.** 이 문장 하나가 wrapper 의심을 끊는다.

### 비유: 21일에 한 번 재는 온도조절기

우울증 치료는 *feedback controller(되먹임 제어기)*다. 의사가 신호를 읽고 약 용량을 조절한다. 그런데:

- **샘플링 주기**가 21일이다. 그 사이에 무너졌다 회복해도 차트는 "안정"이라고 읽는다. 공학에서는 이걸 *aliasing(앨리어싱 = 너무 드물게 재서 생기는 착시)*이라 부른다.
- **센서**가 환자의 기억이다. 그리고 기억은 마지막 3–4일을 과하게 반영한다. *biased sensor(편향된 센서)*.

Fechner는 **샘플링 주기와 센서를 고치고, 루프를 매일 닫는다.** 이 비유는 빌더 버전 1번 슬라이드의 뼈대이고, 투자자 버전에서도 질의응답 때 쓰기 좋다.

### 구조: 왜 이 7장, 이 순서인가

| # | 투자자용 | 시간 | 이 장이 답하는 질문 |
|---|---|---|---|
| 1 | Problem — 21일에 한 번, 357일은 기록 없음 | 0:40 | 진짜 아픈 문제인가? |
| 2 | Insight — 세 번의 물결, 각각 1/3만 풀었다 | 0:40 | 왜 아직 안 풀렸나? 너희는 뭘 다르게 보나? |
| 3 | Solution — 측정 · 행동 · 소속 · 보고의 매일 루프 | 0:50 | 그래서 제품이 뭔가? |
| 4 | Technology — wrapper가 아니다 | 0:50 | 왜 따라 하기 어렵나? |
| 5 | Business model — 환자가 내고, 의사는 무료로 데려온다 | 0:40 | 돈은 어디서, 얼마나 크게? |
| 6 | Competition — 다들 한 구석만 채운다 | 0:30 | 경쟁자는? 빈자리는 진짜 비어 있나? |
| 7 | Team · traction · ask | 0:50 | 왜 너희인가? 무엇을 증명하려고 얼마가 필요한가? |

2번(Insight)이 이 덱의 심장이다. Mindstrong($160M 투자 후 2023년 폐업), Pear(FDA 승인 후 2023년 파산), Woebot(150만 명 사용 후 2025년 소비자 앱 종료)는 SF 투자자 대부분이 아는 이름이다. **"우리는 그 실패를 읽고 설계했다"**는 말은 어떤 기능 설명보다 신뢰를 준다.

### 실제 삶과 연결: 5분은 생각보다 짧다

- 5분 = 영어로 약 **650–700단어**. 대본은 이 길이에 맞춰져 있다(장마다 `data-time`).
- 비원어민이라면 단어 수를 10% 줄이고 숫자를 또박또박 말하는 쪽이 낫다. 숫자 하나를 천천히 말하는 것이 문장 세 개보다 기억에 남는다.
- **라이브 데모는 하지 않는다.** 5분 안에서는 화면 한 장(3번 슬라이드)이 데모보다 강하다. 데모 링크는 마지막 장에 둔다.
- 리허설은 발표자 창(**S**)으로 한다. 타이머가 계획보다 늦으면 빨간색으로 바뀐다.

---

## 2. 대본 A — 투자자용 7장 (5:00)

> 덱의 speaker notes와 같은 내용이다. 덱에서 고치면 여기도 고칠 것.

**1 · Problem (0:40)**
Hi, I'm Taewoo from Fechner. In Korea, a depression patient sees their psychiatrist about once every 21 days. That's eight observed days a year — and 357 days nobody records. In the visit, the doctor has one sensor: the patient's memory — and it over-weights the last three or four days. So medication gets adjusted on a blurry snapshot. Meanwhile only 28% stay on antidepressants past three months, and Korea has the highest suicide rate in the OECD.

**2 · Insight (0:40)**
This isn't a new problem. Three waves of companies tried, and each solved a third of it. Mindstrong raised $160 million to measure patients passively and shut down in 2023 — measurement with no action. Pear had FDA-authorized therapeutics and went bankrupt waiting for payers. Woebot built a chatbot 1.5 million people used and closed its consumer app last year — talk, with no measurement and no people. And every mental-health app hits the same wall: median 15-day retention is 3.9%. Our insight: compare each person only to themselves, and close the loop every day — not every 21 days.

**3 · Solution (0:50)**
Fechner is that daily loop. One, measure. Phone and watch data plus a five-minute nightly call build each patient's personal baseline over eight weeks — in plain words, "today is a once-in-100-days day for you." Two, act. Fetch, our AI companion, calls first at the time the patient chose, and proposes one behavioral-activation step sized to today's energy — a ten-minute walk before lunch, not a CBT lesson. Three, belong. Each patient joins a room of five or six people who share the same doctor. Three tiny actions a day: share a win, cheer someone, make a pledge. Four, report. Before the visit the patient approves a one-page summary, and the doctor gets the last 21 days in 30 seconds — for free.

**4 · Technology (0:50)**
This is not a wrapper. The hard part isn't the LLM — it's knowing when a number is real. Within-person variance in mood and behavior is two to four times between-person variance: group models explain under 5%, individual models 37 to 66%. So the baseline is the model. Our core IP is a measurement protocol: a baseline frozen at the last visit so it can't chase the decline; a coverage gate — under 70% data, we show no number at all; medication changes tagged as events; change only when two signals agree. And because every daily step is logged with what happened the next day, we're building a dataset nobody in this space has: per-person, intervention-labeled outcomes.

**5 · Business model (0:40)**
Patients are our customer, not payers. The daily call and auto-logging are free. Plus is ₩7,900 a month — about $5.60 — for wearables, the room and more Fetch. Doctors and university counseling centers use the dashboard for free — they're our distribution. One psychiatrist sees 125 follow-ups a week. And rooms form per clinic — a local network effect. Korea is the beachhead: about a $75M market at Plus pricing. The US has 12.8 million adults treated for depression — same loop, more than ten times the market.

**6 · Competition (0:30)**
One axis: how well you measure a person against their own baseline. The other: whether anything happens every day. Measurement tools sit bottom-right — they measure, and nothing happens. Chatbots and communities sit top-left — engagement without measurement. We're the only one tying detect, sustain, summarize and safety net into one daily loop.

**7 · Team & ask (0:50)**
We're three founders. I'm a full-stack builder who has shipped products to revenue. Damin builds medical devices — from wearable ECG circuits to prototypes. Yeonseo has five semesters of neuroscience research measuring change against baseline. With a $20K pre-seed we've built a working bilingual prototype of the patient app and doctor dashboard, and written measurement protocol v0 across 71 signals. We're raising [amount] to run our first cohort with a university counseling center, beat the 3.9% retention benchmark, hit 12% paid conversion, and start an IRB pilot on medication adherence. Fechner: the time between visits, measured against each person's usual. Thank you.

---

## 3. 대본 B — 빌더용 7장 (5:00)

톤: 캐주얼하게, 하지만 숫자는 정확하게. 엔지니어는 **상수(constant)**와 **실패 사례**에서 신뢰를 얻는다.

**1 · The bug (0:40)**
Quick framing. Depression treatment is a feedback controller: the psychiatrist reads a signal and adjusts a dose. But the sampling period is 21 days, and the sensor is the patient's memory — which over-weights the last three or four days. So you get aliasing: someone can crash and recover between visits, and the chart says "stable." We're fixing the sample rate and the sensor — then closing the loop every day.

**2 · The baseline is the model (0:40)**
The obvious move is "collect phone data, train a big model." It mostly doesn't work, and the literature says why: within-person variance is two to four times between-person. Same data, same algorithm: group models explain under 5% of the variance; individual models 37 to 66%. One preregistered study got 51% from "this person's usual level" alone. Two outings a week is recovery for one person and a slide for another. So for us, the baseline is the model.

**3 · The engine (0:55)**
Here's the actual engine, constants included. Baseline: the 56 days before your last visit, frozen — if it rolled forward it would chase the decline and normalize it. Location is the weekday median with a shrunk weekend offset; scale is Rousseeuw–Croux Qn, 50% breakdown, so a cluster of bad days doesn't drag the baseline. A day is "off" only after three consecutive days beyond 2 scale units. Change detection is an AR(1)-whitened CUSUM per axis, and we only open a change episode when two different axes fire within seven days. If coverage drops under 70%, we return null — no number beats a wrong number. Confidence is capped at 95. And none of it reaches the user as a z-score: they see "a once-in-100-days day for you."

**4 · Gotchas (0:45)**
Things that kill naive digital phenotyping, which we designed around. Missingness isn't random — people take the watch off on bad days — so we never impute. Antidepressants change sleep directly, so medication changes are events and we never stitch before and after. Insomnia is literally a diagnostic criterion, so predicting depression from sleep is circular. And the benchmarks leak: in DAIC-WOZ all 189 participants reappear in the follow-up set and 104 switch train and test; an interviewer-only model scores F1 0.88. We read the graveyard before writing code.

**5 · Fetch (0:45)**
Fetch is our agent, and it's boring on purpose. Its action space is tiny: one outbound call a day at a time the patient picked, one step a day, quiet hours ten to eight, "I'll rest today" is always a valid answer, and a crisis goes straight to a human and the 109 hotline — no paywall. It never names a disease or claims a cause, and every number comes from the engine, not the LLM. The interesting part is the data exhaust: every step is an intervention with an outcome. Next, we randomize among equally safe steps, HeartSteps-style, so after a few weeks we know which steps move your sleep.

**6 · Rooms (0:40)**
The social layer is the anti-group-chat. Big communities are 90-9-1: almost everyone lurks, and the people who need it most go quiet first. Our rooms are five or six patients of the same doctor, same reason, anonymous. Three micro-actions a day. An AI filter that softens self-attacking words; crisis signals pulled out to one-on-one. You graduate when treatment ends. Business in one breath: patients pay $5.60 a month; doctors get the 30-second summary for free and become distribution.

**7 · Status & ask (0:35)**
Status, honestly: $20K pre-seed; a working prototype — patient app, doctor dashboard, intervention flows — with the engine you just saw running in it; protocol v0 over 71 signals; and the founders wear the watches before IRB. Not done yet: clinical validation, and the randomization layer. We're raising a seed round, and we'd love three things from this room: intros to university counseling centers and psych clinics, people who've shipped background HealthKit or Health Connect collection, and anyone who wants to try to break our protocol. The demo is at fechner.vercel.app.

---

## 4. 이렇게 말하고, 이렇게 말하지 않는다

| ❌ 피할 말 (wrapper 냄새) | ✅ 대신 할 말 | 왜 |
|---|---|---|
| "Our AI predicts depression." | "We measure change against each person's own baseline." | 예측·진단 주장은 규제와 신뢰 둘 다 잃는다 |
| "We have multiple AI agents that…" | "One agent, one job: one small thing done today." | 에이전트 개수는 깊이가 아니라 소음으로 들린다 |
| "Our proprietary foundation model" | "Public pretrained encoders plus our personal layer." | 기초 모델은 수십만 명 데이터가 필요하다 — 정직함이 더 강하다 |
| "AI-powered mental health platform" | "Daily care between psychiatric visits." | 'platform'은 아무것도 설명하지 않는다 |
| "99% accuracy" | "Under 70% coverage, we show no number." | 거절하는 규칙이 정확도 주장보다 믿음을 준다 |
| "Doctors will love it" | "One psychiatrist sees 125 follow-ups a week; the summary takes 30 seconds." | 감정 대신 숫자 |

---

## 5. 날카로운 질문 12개 — 짧은 답

1. **"Isn't this just an LLM wrapper?"**
   Swap the LLM and nothing important changes. The value is the protocol, the per-person intervention-labeled data, and rooms tied to clinics. The LLM talks and extracts — it never produces a number.
2. **"Mindstrong raised $160M and died. Why are you different?"**
   They measured without an action and sold into payers and providers. We start from a daily action the patient values and pays for; measurement serves that action — and it's personal-baseline, not group biomarkers.
3. **"Will patients really pay?"**
   That's our riskiest assumption, and the round is designed to test it: 12% paid conversion by month 9. Safety features stay free regardless.
4. **"Are you a medical device?"**
   We don't diagnose, estimate risk or recommend doses — the doctor sees observed values and deviations from the patient's own usual. MFDS pre-consultation is in our first three months.
5. **"Why would a busy doctor open it?"**
   It's 30 seconds, no typing, and free. Measurement-based care raised remission from 29% to 74% in an RCT (Guo et al., 2015); patients who wrote a pre-visit agenda reported better communication 79% of the time (Anderson et al., 2017).
6. **"Mental-health apps can't retain users."**
   Right — median 15-day retention is 3.9%. That's why Fetch calls first instead of waiting for an app open, and why rooms are small enough that a missing person is noticed. Our month-6 gate is beating 3.9% at 30 days.
7. **"What about privacy?"**
   Messages, call content, photos and exact locations are never collected. The doctor sees keyword counts, not transcripts, and only the page the patient approves.
8. **"Why Korea first?"**
   Highest suicide rate in the OECD, 1.19M patients growing 6.6% a year, only 7.2% one-year service use, and fast access to university counseling centers for our first cohort.
9. **"What if Apple or Samsung builds this?"**
   They own sensors, not the doctor relationship or the rooms. Apple Vitals detects; it doesn't sustain. We read their data through HealthKit and Health Connect.
10. **"Voice AI is expensive."**
    It's our largest variable cost: Plus nets ₩3,835–5,275 minus 30 calls a month. Shorter calls and smaller models are the first cost job; free users are capped.
11. **"How will you validate?"**
    Protocol published before the product, five metrics preregistered, an IRB pilot at month 12 against the 24% 3-month adherence baseline, and a model card that lists where it fails.
12. **"Isn't a room of depressed people risky?"**
    An AI filter softens self-attacking words; self-harm talk is pulled out to one-on-one with 109 guidance; the doctor is alerted without the original text; human moderators with a committed response time, as Supportiv and Togetherall do.

---

## 6. Ask — 금액 정하는 법 (빈칸 채우기)

덱의 "Raising $___"는 일부러 비워 두었다. 금액은 **마일스톤을 사는 데 필요한 돈**으로 정한다.

```
필요 금액 = (월 고정비 × 18개월) + 변동비(음성 통화 · 웨어러블 대여 · IRB) + 버퍼 20%
월 고정비 = 창업자 3명 + 하반기 개발자 1명 + 서버 · 툴
```

이 돈으로 사는 것(덱 7번 장과 같음):

| 시점 | 증명할 것 |
|---|---|
| M3 | Protocol v0 공개 · 인터뷰 15명 · 지표 5개 사전 등록 |
| M6 | 대학 상담센터 첫 코호트 · 30일 유지율 3.9% 초과 |
| M9 | 유료 전환 12% |
| M12 | IRB 임상 파일럿 · 3개월 항우울제 지속률 24% 초과 |
| M18 | 누적 현금 회복 (목표) |

*cohort(코호트) = 같은 시기에 함께 시작한 사용자 묶음.*

---

## 7. 확인해야 할 것

- **발표자 이름:** 대본은 "I'm Taewoo"로 시작한다. 다른 사람이 발표하면 1번과 7번 장의 자기소개를 바꾼다.
- **"6분 진료" 문구:** BM 덱 표지는 "6 minutes in the clinic"을 썼지만, 지원서 덱은 정신건강의학과만의 공개 통계가 없어서 일부러 분 단위를 피했다. 이 피치는 출처가 있는 **21일**만 쓴다.
- **미국 시장 수치:** 한국과 같은 가격(₩7,900 ≈ $5.60)과 환자 매출만 가정했다. 미국 진출 전략을 따로 세우기 전까지는 "hypothesis"라고 말한다.
- **경쟁 지도:** 위치는 정성적이다(2026-10-01 경쟁 조사 + 공개 자료). 질문받으면 "qualitative placement"라고 먼저 말한다.

---

## Sources

- Mindstrong — [Behavioral Health Business, 2023-02-03](https://bhbusiness.com/2023/02/03/mindstrong-winding-down-operations-fires-130-including-ceo/) · [MedTech Dive](https://www.medtechdive.com/news/sondermind-acquires-mindstrong-technology-digital-mental-health/645794/) · [STAT, 2023-04-18](https://www.statnews.com/2023/04/18/mindstrong-pear-future-digital-mental-health/)
- Pear Therapeutics — [SEC 8-K, Chapter 11 filing](https://www.sec.gov/Archives/edgar/data/1835567/000183556723000020/peartherapeuticsfilesforch.htm) · [MDDI](https://www.mddionline.com/software/pear-therapeutics-files-bankruptcy)
- Woebot — [MobiHealthNews](https://www.mobihealthnews.com/news/woebot-health-shutting-down-its-app) · [HLTH, 2025-04-28](https://hlth.com/insights/news/woebot-health-is-shutting-down-its-app-2025-04-28)
- US prevalence — [NIMH, Major Depression](https://www.nimh.nih.gov/health/statistics/major-depression) (21.0M adults with a major depressive episode in 2021; 61.0% received treatment)
- Korea suicide rate — [Korea Times, OECD Health at a Glance 2025](https://www.koreatimes.co.kr/amp/southkorea/health/20251126/koreas-mental-health-related-deaths-exceed-oecd-average-report) (26.2 per 100K age-standardized vs OECD 10.8)
- Micro-randomized trials — [HeartSteps MRT, ClinicalTrials.gov NCT03225521](https://clinicaltrials.gov/study/NCT03225521) · [Sample size for MRTs, arXiv:1504.00238](https://arxiv.org/abs/1504.00238)
- 나머지 수치(HIRA, Fisher 2018, Balliu 2024, Hammelrath 2026, Baumel 2019, DAIC-WOZ 검증, Adler 2024, Guo 2015, Anderson 2017)는 지원서 덱·BM 덱의 출처 표기를 그대로 따른다.

## Change Log

2026-10-05 · v1
- 투자자용 7장 · 빌더용 7장 덱과 이 플레이북을 처음 작성
- 덱 셸에 발표자 대본(N)과 발표자 창 + 타이머(S) 추가
- 이유: SF Tech Week · 딥테크 VC · 엔지니어 대상 5분 피치 준비, seed 라운드 대비
