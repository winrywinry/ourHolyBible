# 성경 본문 출처

이 앱의 기본 본문은 『성경전서 개역한글판』(1961)입니다.

- 번역·발행: 대한성서공회
- 표시: 성경전서 개역한글판 © 대한성서공회 1961
- 대한성서공회 안내: 개역한글판의 저작재산권 보호기간은 2011년 12월 31일에 끝났습니다. 성명표시권과 동일성유지권은 지켜야 합니다.

## 저장 위치

원본 자료는 `data/` 아래에 언어별로 둡니다. 한국어는 `data/ko/`, 영어는 `data/en/`입니다. 앱이 읽는 `public/bible/ko/`는 `npm run data`가 이 원본으로 만드는 결과물이라 저장소에는 넣지 않습니다.

## 디지털 원본

- 데이터셋: [thiagobodruk/bible](https://github.com/thiagobodruk/bible) `json/ko_krv.json`
- 원본 파일: `data/ko/krv.json`
- 앱용 변환본: `public/bible/ko/krv.json`

원본은 66권, 31,103절입니다. 본문 문구는 바꾸지 않고, 책 번호·약어·장절 구조만 앱에서 쓰기 쉽게 정리했습니다.

## 대조

대한성서공회 성경플랫폼의 개역한글 본문과 아래 구절을 대조했고, 문구가 같았습니다.

- 창세기 1:1, 1:13, 1:19
- 시편 23:1, 23:2
- 마태복음 1:1, 1:23
- 요한복음 3:16
- 요한계시록 22:21

`세째`, `네째`, `한곳으로`, `땅위`, `물 가으로`처럼 개역한글 표기가 유지되어 있습니다.

## 본문 글꼴

읽기 본문은 명조입니다. Mac에서는 시스템 글꼴 AppleMyungjo를 쓰고, 그 글꼴이 없는 기기에서는 앱에 넣은 Nanum Myeongjo를 씁니다.

- 글꼴: Nanum Myeongjo
- 저작권: Copyright (c) 2010 NHN Corporation
- 라이선스: SIL Open Font License 1.1 (`public/fonts/NanumMyeongjo-OFL.txt`)

## 이름·지명 표시

읽기 화면의 기본 본문은 명조이고, 사람 이름과 지명은 고딕으로 살짝 굵게 구분합니다. 본문 문구는 바꾸지 않고, 표시 위치만 따로 저장합니다.

- 인명: [bible-inmul](https://bible-inmul.vercel.app/data.json) (CC BY-SA 4.0, Theographic Bible Metadata와 개역개정 한글 이름)
- 지명: [bible-jido](https://bible-jido.vercel.app/data.json) (CC BY-SA 4.0)
- 원본 파일: `data/ko/people.json`, `data/ko/places.json`
- 앱용 표시본: `public/bible/ko/krv-names.json`

개역한글 표기에 맞춰 `예수님`은 `예수`, `성령님`은 `성령`으로 맞추고, 목록에 없는 `여호와`, `이스라엘`, `그리스도`, `아브람`, `사래`, `게바`, `베드로`를 보탰습니다.

## 예수님 말씀 표시

예수님이 하신 말씀은 붉은색으로 구분합니다. 본문 문구는 바꾸지 않고, 표시 위치만 따로 저장합니다. 사람 이름과 지명 글꼴은 말씀 안에서도 그대로 유지합니다.

- 말씀 범위 대조: [nolanbaxter/kjv-bible](https://github.com/nolanbaxter/kjv-bible) KJV red-letter (CC0)
- 원본 파일: `data/en/kjv/` 안의 `matthew.json`, `mark.json`, `luke.json`, `john.json`, `acts.json`, `1-corinthians.json`, `2-corinthians.json`, `revelation.json`
- 앱용 표시본: `public/bible/ko/krv-jesus.json`

개역한글에는 따옴표가 없어, KJV에서 예수님 말씀으로 표시된 절을 기준으로 한글 본문의 `가라사대`, `이르시되` 같은 경계를 찾아 맞췄습니다. 요한복음 3:16-21은 이 대조 자료와 같이 예수님 말씀으로 표시합니다.

사복음서 밖에서는 사도행전, 고린도전서, 고린도후서, 요한계시록의 예수님 말씀을 같은 방식으로 표시합니다. 개역한글 요한계시록 1:8은 `주 하나님이 가라사대`로 되어 있어 하나님 말씀 구분 때까지 색을 넣지 않습니다. 요한계시록 16:15는 이 대조 자료에 없어 표시하지 않습니다.
