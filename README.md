# 리팩토링 극장 － 매개변수를 질의 함수로 바꾸기

**오전 9시 영화 두 장이 왜 24,000원일까요?** 영화 예매를 예로 들어 마틴 파울러의 *Replace Parameter with Query*를 실습하는 한국어 튜토리얼입니다.

[요금 실험 시작](https://technoetic.github.io/replace-parameter-with-query-tutorial/) · [변경 후](https://technoetic.github.io/replace-parameter-with-query-tutorial/?mode=after) · [코드 비교](https://technoetic.github.io/replace-parameter-with-query-tutorial/?view=code) · [연습 문제](https://technoetic.github.io/replace-parameter-with-query-tutorial/?view=quiz) · [개념 노트](https://technoetic.github.io/replace-parameter-with-query-tutorial/?view=guide)

![불이 켜진 극장과 밤거리](src/art/cinema.webp)

## 첫 실험

1. **초기화**를 누르면 오전 9시 상영 영화 두 장의 가격이 16,000원으로 표시됩니다.
2. **다른 시각 넘기기**를 누르면 예매 화면은 오전 9시 상영으로 표시하면서 두 번째 인수로 오후 2시를 넘깁니다. 함수가 계산한 금액은 24,000원입니다.
3. **변경 후**를 누르세요. 요금 함수가 예매 정보에서 직접 시각을 읽어 다시 16,000원을 계산합니다.
4. **코드 비교**에서 강조되는 줄을 확인하고 **결과 비교하기**로 정상 입력 24개를 실행하세요. 연습 문제 네 개 중 한 문제는 호출문을 직접 고칩니다.

오전 11시 전 8,000원, 11시부터 12,000원은 실습을 위해 정한 가상 요금입니다.

## 핵심 원리

호출하는 쪽에서 이미 전달한 객체를 다시 읽어 같은 값을 별도 인수로 보낸다면 두 값이 어긋날 여지가 생깁니다. 함수가 같은 정보를 안전하게 읽을 수 있을 때 조회를 안으로 옮기고 중복 인수를 없앱니다.

```js
// 변경 전
function total(booking, hour) {
  const unit = hour < 11 ? 8000 : 12000;
  return unit * booking.count;
}
total(booking, booking.hour);
```

```js
// 변경 후
function total(booking) {
  const hour = booking.hour;
  const unit = hour < 11 ? 8000 : 12000;
  return unit * booking.count;
}
total(booking);
```

두 예제에는 같은 예매 정보 `const booking = { hour: 9, count: 2 };`를 사용합니다. 화면에는 실험에서 실행하는 [변경 전](src/js/before.js)과 [변경 후](src/js/after.js) 함수 본문이 표시됩니다.

**적용 조건**은 중요합니다. 기존 호출이 항상 같은 상영 시각을 제공하고 계산하는 동안 정보가 변하지 않아야 합니다. 오후 상영에도 조조 할인을 주려고 별도 시각을 넘기는 이벤트라면 할인 기준이 독립적인 입력입니다. 그 값까지 지우면 요금 규칙이 달라집니다.

## 로컬 실행과 검증

Node.js 22 이상이면 별도 패키지를 설치하지 않고 실행할 수 있습니다.

```sh
npm test
npm run build
npm start
```

[로컬 실습 열기](http://127.0.0.1:8954/replace-parameter-with-query-tutorial/)

- 네 시각과 인원 1~6명의 모든 조합을 화면에서 비교합니다. 단위 테스트에서는 하루 24개 정각으로 범위를 넓혀 144가지 정상 입력을 검사합니다.
- 풀이 기록은 같은 브라우저 탭의 세션 저장소에 둡니다. 입력한 답은 정해진 호출 형식과 대조하며 실행하거나 서버로 보내지 않습니다.
- 소스는 `main`, 정적 사이트는 `gh-pages` 브랜치의 루트에 둡니다. [webapp7](https://github.com/Technoetic/webapp7/tree/v0.7.2) 원칙에 맞춰 콘텐츠 해시를 경로에 넣고 배포할 때 이전 버전의 정적 파일을 남깁니다. GitHub Pages의 캐시 설정은 호스팅 서비스가 정하므로 버전 확인에는 고유한 요청 주소를 사용합니다.
- 화면 이동 시 버전 응답을 최대 285ms 기다립니다. 늦은 응답은 다음 이동에 반영하고, 새 버전이 보이더라도 학습 중인 탭을 자동으로 다시 열지 않습니다.

## 출처와 제작

- [마틴 파울러의 원문](https://refactoring.com/catalog/replaceParameterWithQuery.html)과 [반대 방향의 기법](https://refactoring.com/catalog/replaceQueryWithParameter.html)을 참고했습니다. 예매 프로그램과 연습 문제는 이 튜토리얼용으로 작성했습니다.
- 영화관 그림은 [제작 지시문](artwork/cinema.txt)으로 새로 생성했습니다. 영화표와 흐름도는 HTML, CSS, SVG로 그렸습니다.
- [Pretendard](licenses/pretendard.txt) 1.3.9의 필요한 글자를 추려 MarqueeLab으로 이름을 바꿨습니다. [JetBrains Mono](licenses/jetbrains-mono.txt)와 [webapp7](licenses/webapp7.txt)의 라이선스도 포함했습니다. 한글 글꼴을 다시 만들 때만 `fonttools[woff]`와 `python scripts/font.py <PretendardVariable.woff2 경로>`가 필요합니다.
