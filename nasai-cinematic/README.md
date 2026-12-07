# 나사이먹 시네마틱 한 층 시험

`business/taste-inference-20261130`에서 `python3 -m http.server 8765 --bind 127.0.0.1` 실행 후 `/nasai-cinematic/`을 연다. Three.js는 `nasai-3d-floor/node_modules`를 사용한다.

화면을 마우스로 드래그하거나 왼쪽 아래 조이스틱을 마우스나 터치로 누른 채 움직여 조준하고 우클릭 또는 버튼으로 확대·축소한다. 확대 후 목표에 맞춰 좌클릭하면 발사한다. 좌우 버튼으로 목표에 정렬할 수 있다. 기본 시점에 옥상 난간·1인칭 총과 조준경이 보인다. 요원 안내 후 미션과 두 선택지가 나타난다. 장전음 다음 화면에 보이는 1인칭 총에서 격발·반동하며, 아래에서 곡선으로 올라가는 3D 탄환과 추적 카메라·바람 소리, 명중 조각과 답변 표시가 이어진다. 조준경은 두 로봇이 함께 보이도록 하고 좌우 버튼으로 목표를 고른다. 37층 안내는 이 한 층 시험의 설정이다.

도시와 캐릭터는 이미지이며 탄환은 실시간 3D다. 플레이어의 손가락·총·몸은 기존 이미지를 분리해 움직이는 2.5D 연출이며, 적 파괴는 이미지 부위와 입체 금속 부품을 결합한 연출이고, 파동은 실제 굴절이 아닌 시각 효과다. 배경·캐릭터 이미지는 OpenAI 생성물이며 [이용약관](https://openai.com/policies/row-terms-of-use/) 및 적용 법률을 따른다. 추가 결제는 하지 않았다. `view-shot.jpg`는 실제 브라우저 캡처다.

## 로컬 개발자 편집

`nasai-cinematic` 폴더에서 `npm ci`를 실행하고 서버를 켠 뒤 `http://127.0.0.1:8765/nasai-cinematic/?edit=1`을 연다. 일반 주소에는 편집기가 표시되지 않으며 편집 모드는 로컬 주소에서만 열린다. 편집 닫기로 게임을 하고 편집 열기로 돌아간다. 브라우저에서 설정 저장·불러오기, 기본값 초기화를 지원한다. 저장된 설정은 게임 소스에 자동 반영되지 않는다.

수정하기 전에 **현재 화면을 수정 전으로 저장**을 누른다. 화면 요소 이동 또는 펜·직선·화살표·원·사각형·영역 강조·텍스트·지우개로 화면에 표시한다. 참고 이미지를 첨부하고 전후·참고 비교를 누를 수 있다. ZIP 내보내기로 `before.png`, `current.png`, `annotated.png`, `settings.json`, `feedback.json`, 선택한 참고 이미지를 저장한다. ZIP을 Work에 전달하면 화면과 좌표·메모를 함께 읽을 수 있고, ZIP 불러오기로 편집을 이어갈 수 있다. 수정 전 캡처 없이 내보내면 현재 화면이 수정 전 이미지로 저장되며 `feedback.json`에 표시한다.

도시와 목표 건물은 한 장의 배경 이미지라 따로 움직이지 않는다. 밝기는 장면 전체에 적용되는 화면 밝기이고, 조명 위치를 따로 수정하지 않는다. 로봇·요원도 이미지 기반이다. 편집 모드는 이 PC에서만 실행하는 개발 도구이며 로그인 기반 보안 기능이 아니다.


발사음 `assets/rifle-shot.mp3`: The Free Firearm Sound Library의 [Tikka Model T3 근거리 단발 녹음 W_29P.wav](https://github.com/buddingmonkey/FreeFirearmsSFXLibrary/blob/main/Prepared%20SFX/Tikka/W_29P.wav), 제작 Ben Jaszczak, Brian Nelson, Kevin Heras, Matthew Nanney, [CC0 1.0](https://github.com/buddingmonkey/FreeFirearmsSFXLibrary/blob/main/LICENSE). 원본 0.55초부터 2초를 발췌해 음량을 낮추고 MP3로 변환했다. 파일을 불러올 수 없는 경우 기존 합성음을 대신 사용한다.

격발음 `assets/rifle-mix.mp3`: [SuperPhat의 Sniper Rifle](https://pixabay.com/sound-effects/film-special-effects-sniper-rifle-5989/) 격발과 [DennisH18의 sniper rifle](https://pixabay.com/sound-effects/film-special-effects-sniper-rifle-129927/) 앞부분 기계음을 혼합하고 음높이를 약 6% 낮췄다. 두 원본은 [Pixabay Content License](https://pixabay.com/service/terms/)에 따라 사용한다. 원본 음원은 포함하지 않는다.

비행·명중 합성음 `assets/flight-impact.mp3`: [Whoosh Incoming Riser](https://pixabay.com/sound-effects/film-special-effects-whoosh-incoming-riser-245867/)를 3.2초로 편집하고 [Explosion with Debris](https://pixabay.com/sound-effects/horror-explosion-with-debris-494320/) 1초 이후를 이어 붙였다. 비행 중 음량은 점차 높인다. [Pixabay 이용 조건](https://pixabay.com/service/terms/)을 따른다.

장전 후 격발 음원 `assets/rifle-load-fire.mp3`는 위 명시된 DennisH18 장전 부분 다음에 SuperPhat 격발 부분을 이어 붙였으며, 장전이 끝날 때 격발 섬광과 소리가 나오도록 했다.

배경음: [Grime of the City — Psychronic](https://pixabay.com/music/electronic-grime-of-the-city-21860/), Pixabay Content License. 원본 음원은 단독 배포 제한으로 공개 저장소에 포함하지 않는다. 원본을 Pixabay에서 직접 내려받아 `assets/city-music.local.mp3`에 두면 시작 화면부터 반복 재생을 시도한다. 자동 재생이 차단되면 화면이나 배경음 버튼을 누른다. 게임 안 버튼으로 끌 수 있다.
