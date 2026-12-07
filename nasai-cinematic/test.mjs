import {test} from 'node:test';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import fs from 'node:fs';import vm from 'node:vm';import {questions,mission,answerFor} from './questions.mjs';
const require=createRequire(import.meta.url),engine=require('../nasai-v4/engine.js');
const context={window:{}};vm.runInNewContext(fs.readFileSync(new URL('../nasai-v4/foods.js',import.meta.url),'utf8'),context);const foods=context.window.NASAI_FOODS;
test('합의된 14개 문항과 수정 문구를 보존한다',()=>{assert.equal(questions.length,14);assert.equal(questions.filter(q=>q.kind==='기본').length,8);assert.ok(questions.every(q=>q.choices.length===2));assert.equal(questions[0].choices[0][0],'격하게 아무것도 하지 않겠어.');assert.equal(questions[9].choices[1][0],'캬~ 깊다, 깊어.');assert.equal(questions[12].choices[1][0],'맛이 깔끔해 보이고 부담이 없는 거!')});
test('첫 문항 두 선택지가 기존 엔진 값에 연결된다',()=>{const q=mission();assert.equal(q.choices.length,2);assert.deepEqual(answerFor(q,0),{mood:'comfort'});assert.deepEqual(answerFor(q,1),{mood:'change'});assert.throws(()=>answerFor(q,2))});
test('각 답변은 보존된 399개 음식 엔진에 입력된다',()=>{assert.equal(foods.length,399);const q=mission();for(const i of [0,1]){const a=answerFor(q,i);assert.equal(engine.ranked(foods,a).length,399);assert.equal(Object.keys(a).length,1)}});

import {shotTimeline,shotCameraPosition,shotCurve,revealProgress} from './shot-timeline.mjs';
test('격발, 총알 비행, 명중과 답변 표시 순서가 유지된다',()=>{assert.equal(shotTimeline(0).phase,'aim');assert.equal(shotTimeline(1600).phase,'muzzle');assert.equal(shotTimeline(1840).phase,'flight');assert.equal(shotTimeline(1500).impact,false);assert.equal(shotTimeline(5040).impact,true);assert.equal(shotTimeline(5040).done,false);assert.equal(shotTimeline(6820).done,true)});

import {defaults,cleanSettings} from './editor-settings.mjs';
test('편집 설정은 기본값을 유지하고 잘못된 입력을 제한한다',()=>{assert.deepEqual(cleanSettings(null),defaults);assert.equal(defaults.scopeFov,7.5);const x=cleanSettings({scopeFov:0,buildingScale:100,sensitivity:-2,partnerX:250,tint:'invalid',cameraY:NaN});assert.equal(x.scopeFov,1);assert.equal(x.buildingScale,3);assert.equal(x.sensitivity,.1);assert.equal(x.partnerX,250);assert.equal(x.tint,'#ffffff');assert.equal(x.cameraY,0)});

import {joystickVector,joystickDelta} from './joystick.mjs';
test('조이스틱 방향과 대각선 거리는 반경을 넘지 않는다',()=>{assert.deepEqual(joystickVector(0,0,50),{x:0,y:0});assert.deepEqual(joystickVector(25,-25,50),{x:.5,y:-.5});const diagonal=joystickVector(100,100,50);assert.ok(Math.abs(Math.hypot(diagonal.x,diagonal.y)-1)<1e-10);assert.deepEqual(joystickVector(1,1,0),{x:0,y:0})});

test('조이스틱은 프레임 시간과 감도에 따라 움직이고 확대 시 정밀하게 이동한다',()=>{const a={x:1,y:-.5};const wide=joystickDelta(a,.02,false,1),zoom=joystickDelta(a,.02,true,1);assert.equal(wide.x,.076);assert.equal(wide.y,.038);assert.ok(zoom.x<wide.x);assert.deepEqual(joystickDelta(a,0,false,1),{x:0,y:0});assert.equal(joystickDelta(a,1,false,1).x,joystickDelta(a,.05,false,1).x)});

import {isDrag,isQuickClick,floorAim} from './aim-gesture.mjs';
test('작은 흔들림은 클릭이고 드래그나 긴 누름은 발사하지 않는다',()=>{assert.equal(isDrag(0,0,3,3),false);assert.equal(isDrag(0,0,3,4),true);assert.equal(isQuickClick(false,200),true);assert.equal(isQuickClick(true,100),false);assert.equal(isQuickClick(false,400),false)});

test('탄환이 아래에서 곡선으로 올라와 목표에 맞고 카메라는 정면을 유지한다',()=>{const from={x:.62,y:1.2,z:10},target={x:.62,y:1.55,z:-11.9},a=shotCurve(from,target,0),b=shotCurve(from,target,.5),c=shotCurve(from,target,1);assert.deepEqual(a,from);assert.deepEqual(c,target);assert.ok(b.y>from.y&&b.y<(from.y+target.y)/2);const camera=shotCameraPosition(target,b,.5);assert.equal(camera.x,target.x);assert.ok(camera.z>b.z)});

test('탄환은 총구 쪽에서 출발해 목표 중앙으로 향한다',()=>{const a={x:.70,y:1.2,z:10},b={x:.62,y:1.55,z:-11.9};const mid=shotCurve(a,b,.5);assert.ok(mid.x>b.x&&mid.x<a.x);assert.deepEqual(shotCurve(a,b,1),b)});

test('조준경 전환은 부드럽고 시작 조준은 설정된 목표층을 향한다',()=>{assert.equal(revealProgress(0),0);assert.equal(revealProgress(130),.5);assert.equal(revealProgress(260),1);assert.deepEqual(floorAim({buildingX:2,buildingY:1,buildingScale:2,angleX:.5,angleY:.2},0,1.6),{x:1.5,y:4})});
