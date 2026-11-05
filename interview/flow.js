/* Fechner patient interview (self-serve web form): questions and branching.
   Source: field sheet v6 (2026-10-13), patient tab. Shared by index.html (the form) and team.html (the answer view).
   How the spoken guide became a written form:
     - a required question keeps its wording; "→" follow-ups in the same breath became hint lines under the box
     - "ㄴ" follow-ups became their own screen, shown only when the answer before them calls for it
     - where the interviewer would listen for something (a 못 한 말, an AI, a paid app), a tap answer decides the branch
     - the one prompted P1 question (3-x) is asked once, after the open ones, and is marked '물어서' for the team */
(function (root) {
  'use strict';

  const CONFIG = {
    version: 'v6-web1',
    minutes: 15,
    /* Open decisions in the guide. Confirm both periods before the link goes to patients. */
    keepAnswers: '1년',
    keepContact: '2027년 6월 말',
    email: 'hello@fechner.app',
  };

  const SKIP = '__pass';
  const SEG = { out: '외래', center: '센터', private: '사설', none: '비진료' };
  const W = {
    out:     { care: '진료', had: '진료 보신',   go: '병원', place: '병원',     room: '진료실' },
    center:  { care: '상담', had: '상담 받으신', go: '상담', place: '센터',     room: '상담실' },
    private: { care: '상담', had: '상담 받으신', go: '상담', place: '상담센터', room: '상담실' },
  };
  const words = seg => W[seg] || W.out;

  const STAGES = {
    s0:  { t: '시작', band: [3, 5], min: 1 },
    s2:  { t: '넓게 열기', band: [5, 12], min: 2 },
    s3:  { t: '지난 진료 따라가기', band: [12, 46], min: 9, pre: w => `이번엔 ${w.care} 얘기요.` },
    s3p: { t: '[비진료] 대신 묻기', band: [12, 46], min: 5, pre: '요즘 지내시는 얘기로 넘어가 볼게요.' },
    s4:  { t: '기록, 털어놓기, 연락', band: [46, 66], min: 8, pre: '고민 생겼을 때 얘기도 좀 들어 볼게요.' },
    s5:  { t: '돈과 시간', band: [66, 82], min: 5, pre: '이제 돈 얘기 조금만 할게요. 불편하시면 넘어가셔도 돼요.' },
    sm:  { t: '시간 남으면 더 묻기', band: [82, 90], min: 3 },
    s6:  { t: '마무리', band: [90, 100], min: 4, pre: '이제 마지막으로 몇 가지만 여쭤볼게요.' },
  };

  const MODS = { med: '약', hard: '버거웠던 날', contact: '연락과 AI', todo: '하려던 일', missed: '못 간 일정', first: '처음 도움 찾던 때' };
  const MOD_ORDER = {
    out:     ['med', 'hard', 'contact', 'first'],
    center:  ['todo', 'missed', 'contact'],
    private: ['contact', 'hard', 'todo', 'first'],
    none:    ['todo', 'contact', 'missed'],
  };
  const MOD_SLOTS = 4;

  const YN = [['yes', '있어요'], ['no', '없어요']];
  const OK = [['yes', '네, 연락 주세요'], ['no', '아니요, 괜찮아요']];
  const WHO = [['family', '가족'], ['friend', '친구나 애인'], ['memo', '메모장이나 일기'], ['ai', '챗GPT 같은 AI'], ['sns', '커뮤니티나 SNS']];

  /* kind: choice (one tap) · multi · text · contact · info (Fetch says one line, no answer)
     req: a required question in the sheet · tag: which big-3 it feeds · asked: counted as '물어서' */
  const NODES = [
    { id: 'seg', no: '시작', stage: 's0', kind: 'choice', req: true, cond: '모두',
      q: '요즘 마음 건강 때문에 다니시는 데가 있어요?', help: '여러 곳이면 제일 자주 가시는 곳으로 골라 주세요.',
      options: [['out', '정신건강의학과'], ['center', '학교 상담센터'], ['private', '사설 상담센터'], ['none', '지금은 안 다녀요']] },

    /* 2. 넓게 열기 */
    { id: 'q2_1', no: '2-1', stage: 's2', kind: 'text', req: true, cond: '모두',
      q: '요즘 생활에서 제일 신경 쓰고 계신 게 뭐예요? 생각나는 대로 두세 개만요.' },
    { id: 'q2_1t', no: '2-1 꼬리', stage: 's2', kind: 'text', cond: '모두',
      q: '그거 때문에 해 보신 거 있어요? 제일 최근 거 하나만요.', quick: ['없어요'] },

    /* 3. 지난 진료 따라가기 */
    { id: 'q3_1a', no: '3-1', stage: 's3', kind: 'choice', req: true, tag: 'P1', cond: '[외래][센터][사설]',
      q: w => `제일 최근에 ${w.had} 게 언제예요?`,
      options: [['week', '이번 주'], ['last', '지난주'], ['month', '2주에서 한 달 전'], ['more', '한 달 넘었어요']] },
    { id: 'q3_1b', no: '3-1', stage: 's3', kind: 'text', req: true, tag: 'P1', cond: '[외래][센터][사설]',
      q: '그날 가시기 전부터 쭉 얘기해 주실래요?',
      hints: (w, A) => ['그날 몇 시에 가셨는지', '가서 얼마나 기다리셨는지'].concat(A.seg === 'out' ? ['접수하고 기다리는 동안 뭐 적거나 체크하신 게 있었는지'] : []) },
    { id: 'q3_8a', no: '3-8', stage: 's3', kind: 'text', req: true, tag: 'P1', cond: '[외래][센터][사설]',
      q: w => `${w.go} 다니면서 제일 불편했던 게 뭐예요?` },
    { id: 'q3_8b', no: '3-8', stage: 's3', kind: 'text', req: true, tag: 'P1', cond: '3-8에 답을 적었을 때',
      q: '그런 일이 최근엔 언제 있었어요?', hints: ['그때 어떻게 하셨는지'] },
    { id: 'q3_3', no: '3-3', stage: 's3', kind: 'text', req: true, tag: 'P1', cond: '[외래][센터][사설]',
      q: w => `${w.care} 끝나고 나오실 때 무슨 생각 드셨어요?` },
    { id: 'q3_3n', no: '3-3 꼬리', stage: 's3', kind: 'multi', tag: 'P1', cond: '[외래][센터][사설]',
      q: w => `그날 ${w.care} 얘기는 누구한테 하셨어요?`, help: '해당하는 걸 다 골라 주세요.',
      options: WHO.concat([['none', '아무한테도 안 했어요', true]]) },
    { id: 'q3_3say', no: '3-3 꼬리', stage: 's3', kind: 'text', tag: 'P1', cond: '가족이나 친구를 골랐을 때',
      q: '뭐라고 하셨어요?' },
    { id: 'q3_3len', no: '3-3 꼬리', stage: 's3', kind: 'choice', tag: 'P1', cond: '메모장이나 AI를 골랐을 때',
      q: '길게 쓰셨어요, 짧게 쓰셨어요? 내용은 안 적으셔도 돼요.', options: [['long', '길게 썼어요'], ['short', '짧게 썼어요']] },
    { id: 'q3_x', no: '3-3 꼬리', stage: 's3', kind: 'choice', tag: 'P1', asked: true, cond: '[외래][센터][사설] 3단계 끝에 한 번만',
      q: w => `지난 ${w.care} 뒤로 있었던 일 중에 선생님이 아직 모르시는 게 있어요?`, options: YN },
    { id: 'q3_x1', no: '3-3 꼬리', stage: 's3', kind: 'text', tag: 'P1', asked: true, cond: '아직 모르시는 게 "있어요"일 때',
      q: '어쩌다 그 얘기를 못 하게 되셨어요?' },
    { id: 'q3_4', no: '3-4', stage: 's3', kind: 'text', req: true, tag: 'P1', asked: true, cond: '아직 모르시는 게 "있어요"일 때',
      q: '그 얘기 못 해서 그 뒤에 달라진 게 있었어요?', quick: ['딱히 없었어요'] },
    { id: 'q3_5', no: '3-5', stage: 's3', kind: 'choice', req: true, tag: 'P1', cond: '[외래][센터][사설]',
      q: w => `그날 ${w.care} 가시기 전에 무슨 얘기 할지는 언제쯤 정해졌어요?`,
      options: [['days', '며칠 전부터'], ['eve', '전날'], ['way', '가는 길이나 기다리면서'], ['there', '들어가서 그때그때'], ['no', '따로 안 정했어요']] },
    { id: 'q3_5a', no: '3-5 꼬리', stage: 's3', kind: 'choice', tag: 'P1', cond: '미리 정했을 때',
      q: '그 얘기, 어디 적어 가셨어요?',
      options: [['no', '안 적었어요'], ['phone', '폰 메모'], ['paper', '종이'], ['ai', '챗GPT 같은 AI'], ['etc', '그 외']] },
    { id: 'q3_5b', no: '3-5 꼬리', stage: 's3', kind: 'choice', tag: 'P1', cond: '적어 갔을 때',
      q: w => `${w.room}에서 그거 다 얘기하셨어요, 몇 개만 하셨어요?`,
      options: [['all', '다 얘기했어요'], ['some', '몇 개만 했어요'], ['few', '거의 못 했어요']] },
    { id: 'q3_5c', no: '3-5 꼬리', stage: 's3', kind: 'text', tag: 'P1', cond: '다 얘기하지 못했을 때',
      q: '그때 어떠셨어요?' },
    { id: 'q3_6', no: '3-6', stage: 's3', kind: 'choice', req: true, tag: 'P1', cond: '[센터][사설]',
      q: '지난번 상담 끝날 때 선생님이 다음 번까지 해 보자고 하신 거 있었어요? 과제나 연습 같은 거요.',
      options: [['yes', '있었어요'], ['no', '없었어요'], ['forgot', '기억이 안 나요']] },
    { id: 'q3_6a', no: '3-6', stage: 's3', kind: 'text', req: true, tag: 'P1', cond: '해 보자고 하신 게 "있었어요"일 때',
      q: '그거 어떻게 됐어요?',
      hints: ['뭘 해 보자고 하셨는지', '해 볼 틈이 있었는지', '해 보셨으면 해 보시니까 어땠는지', '못 하셨으면 뭐가 제일 걸렸는지'] },
    { id: 'q3_6c', no: '3-6 꼬리', stage: 's3', kind: 'text', tag: 'P1', cond: '해 보자고 하신 게 "있었어요"일 때',
      q: '그다음 상담 때 그 얘기는 어떻게 나왔어요?', hints: ['얘기가 나왔으면 선생님이 뭐라고 하셨는지'], quick: ['아직 다음 상담 전이에요'] },
    { id: 'q3_6n', no: '3-6 꼬리', stage: 's3', kind: 'text', tag: 'P1', cond: '해 보자고 하신 게 "없었어요"일 때',
      q: '그럼 그 전에 선생님이 뭐 해 보자고 하신 건 언제였어요?', hints: ['그건 어떻게 됐는지'], quick: ['한 번도 없었어요'] },
    { id: 'q3_7', no: '3-7', stage: 's3', kind: 'choice', req: true, tag: 'P1', cond: '[외래][센터][사설]',
      q: w => `지난 ${w.care} 뒤로 ${w.place}에 따로 연락해 보신 적 있어요?`, options: YN },
    { id: 'q3_7a', no: '3-7', stage: 's3', kind: 'text', req: true, tag: 'P1', cond: '연락해 본 적 "있어요"일 때',
      q: '어떻게 됐어요?' },

    /* 3'. [비진료] 대신 묻기 */
    { id: 'q3p_1', no: "3'-1", stage: 's3p', kind: 'text', req: true, tag: 'P1', cond: '[비진료]',
      q: '최근에 유난히 처졌던 날 하루만 떠올려 주실래요? 무슨 일이었는지는 안 적으셔도 돼요. 그날 뭘 하셨는지만 들려주세요.' },
    { id: 'q3p_2', no: "3'-2", stage: 's3p', kind: 'multi', req: true, tag: 'P1', cond: '[비진료]',
      q: '그날 일, 어디 털어놓은 데 있었어요? 사람한테든 커뮤니티든요.', help: '해당하는 걸 다 골라 주세요.',
      options: WHO.concat([['none', '아무 데도 안 했어요', true]]) },
    { id: 'q3p_2a', no: "3'-2", stage: 's3p', kind: 'text', req: true, tag: 'P1', cond: '털어놓은 데가 있을 때',
      q: '어디에 어떻게 하셨어요?' },
    { id: 'q3p_3', no: "3'-3", stage: 's3p', kind: 'text', req: true, tag: 'P1', cond: '"아무 데도 안 했어요"일 때',
      q: '그렇게 그냥 지나가고 나서 달라진 게 있었어요?', quick: ['딱히 없었어요'] },
    { id: 'q3p_3t', no: "3'-3 꼬리", stage: 's3p', kind: 'text', tag: 'P1', cond: '"아무 데도 안 했어요"일 때',
      q: "그날 '이럴 때 누가 옆에 있었으면' 싶었던 순간도 있었어요?",
      hints: ['어떤 사람이었으면 했는지', '그런 사람한테 연락해 보려고 하신 적이 있는지'], quick: ['없었어요'] },
    { id: 'q3p_4', no: "3'-4", stage: 's3p', kind: 'choice', req: true, tag: 'P1', cond: '[비진료]',
      q: "제일 최근에 '병원이나 상담 한번 가 볼까' 하신 게 언제예요?",
      options: [['month', '최근 한 달 안'], ['months', '몇 달 전'], ['year', '1년 넘었어요'], ['never', '그런 생각은 안 해 봤어요']] },
    { id: 'q3p_4a', no: "3'-4", stage: 's3p', kind: 'text', req: true, tag: 'P1', cond: '가 볼까 한 적이 있을 때',
      q: '그때 뭐 찾아보신 거 있어요?', hints: ['어디까지 알아보셨는지'], quick: ['안 찾아봤어요'] },

    /* 4. 기록, 털어놓기, 연락 */
    { id: 'q4_1', no: '4-1', stage: 's4', kind: 'multi', req: true, tag: 'P3', cond: '모두',
      q: '고민 있을 때 털어놓거나 적어 두는 데 있어요? 뭐든 괜찮아요.', help: '해당하는 걸 다 골라 주세요.',
      options: [['people', '가족이나 친구'], ['memo', '메모장이나 일기'], ['sns', '커뮤니티나 SNS'], ['ai', '챗GPT 같은 AI'], ['app', '기분이나 잠 기록 앱'], ['none', '딱히 없어요', true]] },
    { id: 'q4_1a', no: '4-1 꼬리', stage: 's4', kind: 'choice', tag: 'P3', cond: '털어놓는 데가 있을 때',
      q: '제일 최근엔 언제 하셨어요?', options: [['today', '오늘이나 어제'], ['week', '이번 주'], ['month', '이번 달'], ['more', '그보다 전']] },
    { id: 'q4_1b', no: '4-1 꼬리', stage: 's4', kind: 'choice', tag: 'P3', cond: '털어놓는 데가 있을 때',
      q: '처음 하신 지는 얼마나 됐어요?', options: [['m1', '한 달이 안 됐어요'], ['mfew', '몇 달 됐어요'], ['y1', '1년 넘었어요']] },
    { id: 'q4_1ai', no: '4-1 꼬리', stage: 's4', kind: 'choice', tag: 'P3', cond: 'AI를 골랐을 때',
      q: 'AI랑은 채팅으로 하셨어요, 말로 하셨어요?', options: [['chat', '채팅으로'], ['voice', '말로'], ['both', '둘 다']] },
    { id: 'q4_1ai2', no: '4-1 꼬리', stage: 's4', kind: 'choice', tag: 'P3', cond: 'AI를 골랐을 때',
      q: '요즘도 하세요?', options: [['yes', '네, 해요'], ['some', '가끔 해요'], ['no', '이제 안 해요']] },
    { id: 'q4_1n', no: '4-1 꼬리', stage: 's4', kind: 'choice', tag: 'P3', cond: '"딱히 없어요"일 때',
      q: '기분이나 잠 같은 걸 앱에 적어 보신 적은 있어요?', options: YN },
    { id: 'q4_1q', no: '4-1 꼬리', stage: 's4', kind: 'choice', tag: 'P3', cond: '모두',
      q: '하다가 그만두신 것도 있어요? 지우신 앱이든, 듀오링고나 운동처럼 매일 하려던 거든요.', options: YN },
    { id: 'q4_1q2', no: '4-1 꼬리', stage: 's4', kind: 'text', tag: 'P3', cond: '그만둔 게 "있어요"일 때',
      q: '제일 최근 거요, 며칠 하셨어요?', hints: ['뭐였는지', '그만두실 즈음엔 무슨 일이 있었는지'] },
    { id: 'q4_1d', no: '4-1 꼬리', stage: 's4', kind: 'choice', tag: 'P3', cond: '모두',
      q: '지금도 매일 하는 게 있어요?', options: YN },
    { id: 'q4_1d2', no: '4-1 꼬리', stage: 's4', kind: 'text', tag: 'P3', cond: '매일 하는 게 "있어요"일 때',
      q: '그건 어떻게 꾸준히 하세요?', hints: ['빠진 날은 어떻게 하셨는지'] },
    { id: 'q4_3', no: '4-3', stage: 's4', kind: 'choice', req: true, tag: '전화 가설', cond: '모두',
      q: '모르는 번호나 앱에서 걸려 온 전화, 제일 최근에 받으신 게 언제예요?',
      options: [['today', '오늘이나 어제'], ['week', '이번 주'], ['month', '이번 달'], ['old', '기억이 안 나요'], ['never', '그런 전화는 안 받아요']] },
    { id: 'q4_3a', no: '4-3', stage: 's4', kind: 'text', req: true, tag: '전화 가설', cond: '받은 전화가 있을 때',
      q: '어떤 전화였어요?' },
    { id: 'q4_3b', no: '4-3 꼬리', stage: 's4', kind: 'text', tag: '전화 가설', cond: '모두',
      q: '반대로 안 받으신 전화는요? 제일 최근 거 하나만요.', quick: ['생각 안 나요'] },
    { id: 'q4_3c', no: '4-3 꼬리', stage: 's4', kind: 'text', tag: '전화 가설', cond: '모두',
      q: '알림 끄신 앱 중에 제일 최근 건 뭐예요?', hints: ['어쩌다 끄셨는지'], quick: ['끈 적 없어요'] },

    /* 5. 돈과 시간 */
    { id: 'q5_1', no: '5-1 ★', stage: 's5', kind: 'choice', req: true, tag: 'P2', cond: '[외래][사설][비진료]',
      q: (w, A) => A.seg === 'none'
        ? '최근 6개월 동안 마음 건강 때문에 본인 돈으로 쓰신 거 있어요? 상담이나 앱, 책 같은 거요. 지금은 그만두신 거라도 괜찮아요.'
        : '지금 다니시는 데 말고요, 최근 6개월 동안 마음 건강 때문에 본인 돈으로 따로 쓰신 거 있어요? 다른 상담이나 앱, 책 같은 거요. 지금은 그만두신 거라도 괜찮아요.',
      options: YN },
    { id: 'q5_1a', no: '5-1 ★', stage: 's5', kind: 'text', req: true, tag: 'P2', cond: '따로 쓴 돈이 "있어요"일 때',
      q: '뭐에 쓰셨어요?', hints: ['제일 최근엔 언제 쓰셨는지'] },
    { id: 'q5_1b', no: '5-1 꼬리', stage: 's5', kind: 'choice', tag: 'P2', cond: '따로 쓴 돈이 "있어요"일 때',
      q: '대충 얼마쯤 쓰셨어요?', help: '다 합쳐서요.',
      options: [['a', '만 원이 안 돼요'], ['b', '1만 원에서 5만 원'], ['c', '5만 원에서 20만 원'], ['d', '20만 원 넘게']] },
    { id: 'q5_1c', no: '5-1 꼬리', stage: 's5', kind: 'choice', tag: 'P2', cond: '따로 쓴 돈이 "있어요"일 때',
      q: '얼마 동안 하셨어요?', options: [['once', '한 번만'], ['m1', '한 달쯤'], ['mfew', '몇 달'], ['half', '반년 넘게']] },
    { id: 'q5_1d', no: '5-1 꼬리', stage: 's5', kind: 'choice', tag: 'P2', cond: '따로 쓴 돈이 "있어요"일 때',
      q: '지금도 내세요?', options: [['yes', '네, 내고 있어요'], ['quit', '끊었어요']] },
    { id: 'q5_1e', no: '5-1 꼬리', stage: 's5', kind: 'text', tag: 'P2', cond: '"끊었어요"일 때',
      q: '끊을 때쯤 뭐가 달라졌어요?', hints: ['끊고 나서는 대신 뭘 하셨는지'] },
    { id: 'q5_1f', no: '5-1 꼬리', stage: 's5', kind: 'choice', tag: 'P2', cond: '따로 쓴 돈이 "있어요"일 때',
      q: '그건 누가 내셨어요?', options: [['me', '제가 냈어요'], ['fam', '가족이 냈어요'], ['etc', '그 외']] },
    { id: 'q5_1g', no: '5-1 꼬리', stage: 's5', kind: 'choice', tag: 'P2', cond: '따로 쓴 돈이 "없어요"일 때',
      q: '결제하려다 만 적은 있어요?', options: YN },
    { id: 'q5_1h', no: '5-1 꼬리', stage: 's5', kind: 'text', tag: 'P2', cond: '결제하려다 만 적이 "있어요"일 때',
      q: '제일 최근에 그러셨을 때, 어디까지 하다가 그만두셨어요?' },
    { id: 'q5_1i', no: '5-1 꼬리', stage: 's5', kind: 'text', tag: 'P2', cond: '따로 쓴 돈이 "없어요"일 때',
      q: '돈 말고 시간을 따로 내서 하신 건요? 영상이나 모임, 운동 같은 거요.', hints: ['지난주엔 언제 하셨는지'], quick: ['없어요'] },
    { id: 'q5_2', no: '5-2', stage: 's5', kind: 'text', req: true, tag: '참고', cond: '모두 ([센터]는 선택)',
      q: '이건 마음이랑 상관없는 건데요, 매달 나가는 구독 뭐 있으세요?', quick: ['없어요'] },
    { id: 'q5_2a', no: '5-2', stage: 's5', kind: 'text', req: true, tag: '참고', cond: '모두 ([센터]는 선택)',
      q: '구독 끊으신 것 중에 제일 최근 건 뭐예요?', hints: ['끊을 때쯤 무슨 일이 있었는지'], quick: ['끊은 적 없어요'] },
    { id: 'q5_3', no: '5-3', stage: 's5', kind: 'choice', req: true, tag: 'P2', cond: '[센터]',
      q: '센터 상담은 몇 번까지 받을 수 있다고 들으셨어요?',
      options: [['a', '5번까지'], ['b', '6번에서 10번'], ['c', '그보다 많이'], ['d', '제한 없다고 들었어요'], ['e', '들은 적 없어요']] },
    { id: 'q5_3a', no: '5-3', stage: 's5', kind: 'text', req: true, tag: 'P2', cond: '[센터]',
      q: '다 끝나면 그다음은 어떻게 하기로 하셨어요?', quick: ['아직 안 정했어요'] },
    { id: 'q5_3b', no: '5-3', stage: 's5', kind: 'choice', req: true, tag: 'P2', cond: '[센터]',
      q: '학교에서 공짜로 주는 앱이나 프로그램 써 보신 거 있어요?', options: YN },
    { id: 'q5_3c', no: '5-3', stage: 's5', kind: 'text', req: true, tag: 'P2', cond: '써 본 게 "있어요"일 때',
      q: '뭐였어요?', hints: ['지금도 쓰시는지'] },

    /* (+) 시간 남으면 더 묻기. more0..3 ask before each module; the module follows the tag's default order */
    ...Array.from({ length: MOD_SLOTS }, (_, i) => ({
      id: 'more' + i, no: '(+)', stage: 'sm', kind: 'choice',
      cond: i === 0 ? '모두. 5번 끝나고 6번 전에' : '앞의 더 묻기를 끝냈고 남은 주제가 있을 때',
      q: i === 0 ? '꼭 여쭤보고 싶었던 건 여기까지예요. 괜찮으시면 하나만 더 여쭤봐도 될까요? 3~4분이면 돼요.' : '하나만 더 여쭤봐도 될까요?',
      help: i === 0 ? '안 하셔도 바로 마무리할게요.' : '',
      options: [['yes', '네, 하나만 더요'], ['no', '여기까지만 할게요']] })),

    { id: 'm_med1', no: '약', stage: 'sm', mod: 'med', kind: 'choice', cond: '[외래]만',
      q: '약 제때 챙겨 드시기 어려운 날도 있잖아요. 그런 날이 있었으면, 선생님이랑은 그 얘기 하셨어요?',
      options: [['none', '그런 날은 없었어요'], ['told', '있었고, 얘기했어요'], ['not', '있었는데 얘기 안 했어요'], ['quit', '지금은 끊었어요'], ['nomed', '약은 안 먹어요']] },
    { id: 'm_med_note', no: '약', stage: 'sm', mod: 'med', kind: 'info', cond: '"지금은 끊었어요"일 때',
      q: '선생님께 꼭 말씀드려 보세요.' },

    { id: 'm_hard1', no: '버거웠던 날', stage: 'sm', mod: 'hard', kind: 'text', tag: 'P1', cond: '[외래][센터][사설]',
      q: '최근에 좀 버거우셨던 날 하루만 떠올려 주실래요? 무슨 일이었는지는 빼고, 그날 누구랑 연락하셨는지 적어 주세요.' },
    { id: 'm_hard2', no: '버거웠던 날', stage: 'sm', mod: 'hard', kind: 'choice', tag: 'P1', cond: '[외래][센터][사설]',
      q: '그날 일, 선생님도 아셨어요?', options: [['yes', '네, 아셨어요'], ['no', '모르세요']] },
    { id: 'm_hard2a', no: '버거웠던 날', stage: 'sm', mod: 'hard', kind: 'text', tag: 'P1', cond: '"네, 아셨어요"일 때',
      q: '언제, 어떻게 아셨어요?' },
    { id: 'm_hard4', no: '버거웠던 날', stage: 'sm', mod: 'hard', kind: 'choice', tag: 'P1', cond: '[외래][센터][사설]',
      q: '예약을 앞당기거나 미루신 적도 있어요?', options: YN },
    { id: 'm_hard4a', no: '버거웠던 날', stage: 'sm', mod: 'hard', kind: 'text', tag: 'P1', cond: '앞당기거나 미룬 적이 "있어요"일 때',
      q: '제일 최근엔 언제였어요?', hints: ['그땐 무슨 사정이었는지'] },
    { id: 'm_hard3', no: '버거웠던 날', stage: 'sm', mod: 'hard', kind: 'text', tag: 'P1', cond: '[외래][센터][사설]',
      q: "그날 '이럴 때 누가 옆에 있었으면' 싶었던 순간도 있었어요?",
      hints: ['어떤 사람이었으면 했는지', '그런 사람한테 연락해 보려고 하신 적이 있는지'], quick: ['없었어요'] },

    { id: 'm_con1', no: '연락과 AI', stage: 'sm', mod: 'contact', kind: 'text', tag: '전화 가설', cond: '모두',
      q: '지난주에 온 연락 중에 바로 답하신 거 하나랑, 끝까지 답 안 하신 거 하나만 생각해 보실래요? 둘이 뭐가 달랐어요?' },
    { id: 'm_con2', no: '연락과 AI', stage: 'sm', mod: 'contact', kind: 'text', tag: '전화 가설', cond: '모두',
      q: '어제 마지막으로 받으신 전화는 어떤 전화였어요?', quick: ['전화가 안 왔어요'] },
    { id: 'm_con3', no: '연락과 AI', stage: 'sm', mod: 'contact', kind: 'choice', tag: 'P3', cond: '4-1에서 AI를 안 골랐을 때',
      q: '챗GPT 같은 AI한테 개인적인 얘기 해 보신 적 있어요?', options: YN },
    { id: 'm_con3a', no: '연락과 AI', stage: 'sm', mod: 'contact', kind: 'text', tag: 'P3', cond: 'AI한테 해 본 적이 "있어요"일 때',
      q: '제일 최근엔 언제였어요?', hints: ['무슨 일 때문이었는지', '그 뒤로도 하셨는지'] },

    { id: 'm_do1', no: '하려던 일', stage: 'sm', mod: 'todo', kind: 'choice', cond: '모두',
      q: "어제나 그제 '이거 해야지' 하고 마음먹으셨던 일 있었어요?",
      options: [['did', '있었고, 했어요'], ['not', '있었는데 못 했어요'], ['none', '딱히 없었어요']] },
    { id: 'm_do2', no: '하려던 일', stage: 'sm', mod: 'todo', kind: 'text', cond: '"있었고, 했어요"일 때',
      q: '그거 몇 시쯤 시작하셨어요?', hints: ['어떻게 하다가 하게 되셨는지'] },
    { id: 'm_do3', no: '하려던 일', stage: 'sm', mod: 'todo', kind: 'text', cond: '"있었는데 못 했어요"일 때',
      q: '그때 뭐가 제일 걸렸어요?' },

    { id: 'm_miss1', no: '못 간 일정', stage: 'sm', mod: 'missed', kind: 'text', cond: '모두',
      q: (w, A) => A.seg === 'none'
        ? '수업이나 출근, 면접처럼 꼭 가야 하는데 못 가신 날, 제일 최근엔 언제였어요?'
        : '수업이나 출근처럼 꼭 가야 하는데 못 가신 날, 제일 최근엔 언제였어요?',
      hints: ['그날 아침엔 어떻게 됐는지'], quick: ['그런 날은 없었어요'] },
    { id: 'm_miss2', no: '못 간 일정', stage: 'sm', mod: 'missed', kind: 'text', cond: '못 간 날이 있을 때',
      q: '못 가신 거 누가 알았어요?', hints: ['그다음엔 어떻게 하셨는지'] },
    { id: 'm_miss3', no: '못 간 일정', stage: 'sm', mod: 'missed', kind: 'text', cond: '모두',
      q: '반대로 늦을 뻔했는데 결국 가신 날은요? 제일 최근 걸로요.', hints: ['그날은 뭐가 있었는지'], quick: ['생각 안 나요'] },

    { id: 'm_first1', no: '처음 도움 찾던 때', stage: 'sm', mod: 'first', kind: 'text', cond: '[외래][센터][사설]',
      q: '처음에 병원이나 상담 가 봐야겠다고 생각하셨던 때 기억나세요?', hints: ['그러고 실제로 가시기까지 얼마나 걸렸는지'] },
    { id: 'm_first2', no: '처음 도움 찾던 때', stage: 'sm', mod: 'first', kind: 'text', cond: '[외래][센터][사설]',
      q: '그때 어디서 알아보셨어요?', hints: ['제일 망설여졌던 게 뭐였는지'] },

    /* 6. 마무리 */
    { id: 'q6_2', no: '6-2', stage: 's6', kind: 'text', req: true, cond: '모두',
      q: '저희가 안 여쭤본 것 중에 이건 꼭 물어봤어야 한다 싶은 거 있으세요?', quick: ['없어요'] },
    { id: 'q6_3', no: '6-3', stage: 's6', kind: 'choice', req: true, cond: '모두 (베타 IRB 승인 전 문구)',
      q: (w, A) => A.seg === 'none'
        ? '진료나 상담 사이에 있었던 일을 짧게 적어 두면, 가기 전에 할 말을 정리하게 도와주는 앱을 만들고 있어요. 이번 테스트는 지금 진료나 상담 받고 계신 분들만 해요. 나중에 해 보실 수 있게 되면 연락드려도 될까요?'
        : `${w.care} 사이에 있었던 일을 짧게 적어 두면, ${w.care} 전에 할 말을 정리하게 도와주는 앱을 만들고 있어요. 테스트하게 되면 연락드려도 될까요?`,
      help: '싫으시면 편하게 넘어가세요.', options: OK },
    { id: 'q6_3p', no: '6-3 끝', stage: 's6', kind: 'choice', req: true, cond: '모두',
      q: '이번 테스트랑 별개로, 새로 만든 걸 먼저 써 보고 의견 주실 분들을 따로 모으고 있어요. 그 모임 쪽으로도 연락드려도 될까요?',
      help: `연락처는 ${CONFIG.keepContact}까지만 두고, 빼 달라고 하시면 바로 지워요.`, options: OK },
    { id: 'q6_c', no: '6-3 연락처', stage: 's6', kind: 'contact', cond: '둘 중 하나라도 "네"일 때. 답변과 따로 저장',
      q: '어디로 연락드리면 될까요?', ph: '전화번호나 카톡 아이디, 이메일 중 편하신 걸로' },
    { id: 'q6_4', no: '6-4', stage: 's6', kind: 'choice', req: true, cond: '모두. 판단에는 안 씀',
      q: '오늘 적으시면서 마음은 좀 어떠셨어요?', options: [['ok', '괜찮았어요'], ['heavy', '조금 무거웠어요'], ['hard', '많이 힘들었어요']] },
  ];

  const byId = Object.fromEntries(NODES.map(n => [n.id, n]));

  const MOD_NODES = {
    med:     (A, is) => ['m_med1'].concat(is('m_med1', 'quit') ? ['m_med_note'] : []),
    hard:    (A, is) => ['m_hard1', 'm_hard2'].concat(is('m_hard2', 'yes') ? ['m_hard2a'] : [], ['m_hard4'], is('m_hard4', 'yes') ? ['m_hard4a'] : [], ['m_hard3']),
    contact: (A, is, has) => ['m_con1', 'm_con2'].concat(has('q4_1', 'ai') ? [] : ['m_con3'], !has('q4_1', 'ai') && is('m_con3', 'yes') ? ['m_con3a'] : []),
    todo:    (A, is) => ['m_do1'].concat(is('m_do1', 'did') ? ['m_do2'] : [], is('m_do1', 'not') ? ['m_do3'] : []),
    missed:  (A, is, has, wrote) => ['m_miss1'].concat(wrote('m_miss1') && A.m_miss1 !== '그런 날은 없었어요' ? ['m_miss2'] : [], ['m_miss3']),
    first:   () => ['m_first1', 'm_first2'],
  };

  function moduleOrder(A) {
    const list = (MOD_ORDER[A.seg] || []).slice();
    /* sheet rule: for [외래], drop 연락과 AI when AI already came up in 4-1 */
    return A.seg === 'out' && Array.isArray(A.q4_1) && A.q4_1.includes('ai') ? list.filter(m => m !== 'contact') : list;
  }

  /* The ordered list of screens for the answers so far. Recomputed after every answer. */
  function build(A) {
    const out = ['seg'];
    const seg = A.seg;
    if (!SEG[seg]) return out;
    const is = (id, v) => A[id] === v;
    const has = (id, v) => Array.isArray(A[id]) && A[id].includes(v);
    const wrote = id => typeof A[id] === 'string' && A[id] !== SKIP && A[id].trim() !== '';
    const picked = id => Array.isArray(A[id]) && A[id].length > 0;
    const add = (...ids) => out.push(...ids);

    add('q2_1', 'q2_1t');

    if (seg !== 'none') {
      add('q3_1a', 'q3_1b', 'q3_8a');
      if (wrote('q3_8a')) add('q3_8b');
      add('q3_3', 'q3_3n');
      if (has('q3_3n', 'family') || has('q3_3n', 'friend')) add('q3_3say');
      if (has('q3_3n', 'memo') || has('q3_3n', 'ai')) add('q3_3len');
      add('q3_x');
      if (is('q3_x', 'yes')) add('q3_x1', 'q3_4');
      add('q3_5');
      if (['days', 'eve', 'way'].includes(A.q3_5)) {
        add('q3_5a');
        if (['phone', 'paper', 'ai', 'etc'].includes(A.q3_5a)) {
          add('q3_5b');
          if (['some', 'few'].includes(A.q3_5b)) add('q3_5c');
        }
      }
      if (seg !== 'out') {
        add('q3_6');
        if (is('q3_6', 'yes')) add('q3_6a', 'q3_6c');
        if (is('q3_6', 'no')) add('q3_6n');
      }
      add('q3_7');
      if (is('q3_7', 'yes')) add('q3_7a');
    } else {
      add('q3p_1', 'q3p_2');
      if (picked('q3p_2')) { if (has('q3p_2', 'none')) add('q3p_3', 'q3p_3t'); else add('q3p_2a'); }
      add('q3p_4');
      if (['month', 'months', 'year'].includes(A.q3p_4)) add('q3p_4a');
    }

    add('q4_1');
    if (picked('q4_1')) {
      if (has('q4_1', 'none')) add('q4_1n');
      else { add('q4_1a', 'q4_1b'); if (has('q4_1', 'ai')) add('q4_1ai', 'q4_1ai2'); }
    }
    add('q4_1q');
    if (is('q4_1q', 'yes')) add('q4_1q2');
    add('q4_1d');
    if (is('q4_1d', 'yes')) add('q4_1d2');
    add('q4_3');
    if (['today', 'week', 'month'].includes(A.q4_3)) add('q4_3a');
    add('q4_3b', 'q4_3c');

    if (seg !== 'center') {
      add('q5_1');
      if (is('q5_1', 'yes')) { add('q5_1a', 'q5_1b', 'q5_1c', 'q5_1d'); if (is('q5_1d', 'quit')) add('q5_1e'); add('q5_1f'); }
      if (is('q5_1', 'no')) { add('q5_1g'); if (is('q5_1g', 'yes')) add('q5_1h'); add('q5_1i'); }
    }
    add('q5_2', 'q5_2a');
    if (seg === 'center') { add('q5_3', 'q5_3a', 'q5_3b'); if (is('q5_3b', 'yes')) add('q5_3c'); }

    const order = moduleOrder(A);
    for (let i = 0; i < order.length && i < MOD_SLOTS; i++) {
      add('more' + i);
      if (!is('more' + i, 'yes')) break;
      add(...MOD_NODES[order[i]](A, is, has, wrote));
    }

    add('q6_2', 'q6_3', 'q6_3p');
    if (is('q6_3', 'yes') || is('q6_3p', 'yes')) add('q6_c');
    add('q6_4');
    return out;
  }

  /* Resolve a node's text for the current answers (strings may be functions of the segment's words). */
  function text(node, key, A) {
    const v = node[key];
    return typeof v === 'function' ? v(words(A && A.seg), A || {}) : (v == null ? '' : v);
  }
  function label(node, v) {
    const o = (node.options || []).find(o => o[0] === v);
    return o ? o[1] : v;
  }

  root.FLOW = { CONFIG, SKIP, SEG, STAGES, MODS, MOD_ORDER, NODES, byId, build, moduleOrder, words, text, label };
})(typeof window !== 'undefined' ? window : globalThis);
