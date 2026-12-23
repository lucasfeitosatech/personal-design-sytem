import { describe, expect, it } from 'vitest';
import {
  ANDROID_KEYBOARD_DURATION_MS,
  IOS_FALLBACK_TOP_INSET,
  androidKeyboardLift,
  computeMaxSheetHeight,
  defaultTopInset,
  iosKeyboardLift,
  iosKeyboardOverlap,
  keyboardAnimationDuration,
  updateRootBaseline,
} from './keyboard';

describe('sheet keyboard math', () => {
  it('computes iOS keyboard overlap from endCoordinates.screenY including hide frames', () => {
    // Keyboard shown on an 844pt screen.
    expect(iosKeyboardOverlap(844, 508)).toBe(336);
    // Keyboard hidden: iOS still sends non-zero height, but screenY equals windowHeight.
    expect(iosKeyboardOverlap(844, 844)).toBe(0);
    expect(iosKeyboardOverlap(844, 900)).toBe(0);
    // Hardware keyboard accessory bar.
    expect(iosKeyboardOverlap(844, 790)).toBe(54);
  });

  it('lifts fully on Android 15+ edge-to-edge and avoids double-counting when Android resizes', () => {
    // Edge-to-edge Android 15+: window height does not change.
    expect(androidKeyboardLift({ keyboardHeight: 310, baselineHeight: 915, currentHeight: 915, safeBottom: 24 })).toBe(310);
    // Older Android adjustResize: the window already shrank by the keyboard and the bar under it.
    expect(androidKeyboardLift({ keyboardHeight: 310, baselineHeight: 915, currentHeight: 581, safeBottom: 24 })).toBe(-24);
    // The same without a navigation bar: nothing left to do.
    expect(androidKeyboardLift({ keyboardHeight: 310, baselineHeight: 915, currentHeight: 605, safeBottom: 0 })).toBe(0);
    // Partial resize: only the uncounted delta is added.
    expect(androidKeyboardLift({ keyboardHeight: 310, baselineHeight: 867, currentHeight: 605, safeBottom: 24 })).toBe(48);
    // Keyboard hidden.
    expect(androidKeyboardLift({ keyboardHeight: 0, baselineHeight: 915, currentHeight: 915, safeBottom: 24 })).toBe(0);
  });

  it('keeps the maximum root height per orientation width and resets on rotation', () => {
    const portrait = updateRootBaseline(null, { width: 412, height: 915 });
    expect(portrait).toEqual({ width: 412, height: 915 });

    // Android adjustResize shrinks height before keyboardDidShow: baseline stays 915.
    const shrunk = updateRootBaseline(portrait, { width: 412, height: 605 });
    expect(shrunk).toEqual({ width: 412, height: 915 });

    // Rotation changes width: baseline resets to landscape dimensions.
    const landscape = updateRootBaseline(shrunk, { width: 915, height: 412 });
    expect(landscape).toEqual({ width: 915, height: 412 });
  });

  it('caps panel height at 90% of what remains above the keyboard and below the top inset', () => {
    // No keyboard on 844pt iPhone with 59pt top inset: floor((844 - 59) * 0.9) = 706.
    expect(computeMaxSheetHeight({ availableRootHeight: 844, topInset: 59, keyboardLift: 0 })).toBe(706);
    // With 336pt keyboard: floor((844 - 59 - 336) * 0.9) = 404.
    expect(computeMaxSheetHeight({ availableRootHeight: 844, topInset: 59, keyboardLift: 336 })).toBe(404);
    // Android <= 14 already resized root to 605pt with keyboardLift 0: floor((605 - 24) * 0.9) = 522.
    expect(computeMaxSheetHeight({ availableRootHeight: 605, topInset: 24, keyboardLift: 0 })).toBe(522);
    // Never negative.
    expect(computeMaxSheetHeight({ availableRootHeight: 200, topInset: 50, keyboardLift: 300 })).toBe(0);
  });

  it('chooses platform-appropriate top inset fallback', () => {
    expect(defaultTopInset('android', 32)).toBe(32);
    expect(defaultTopInset('android', null)).toBe(0);
    expect(defaultTopInset('ios', undefined)).toBe(IOS_FALLBACK_TOP_INSET);
    expect(defaultTopInset('web')).toBe(0);
  });

  it('follows iOS event duration, animates Android in 200 ms, and snaps when reduced or measuring', () => {
    expect(keyboardAnimationDuration({ platform: 'ios', eventDuration: 250, reduced: false, snap: false })).toBe(250);
    expect(keyboardAnimationDuration({ platform: 'android', eventDuration: 0, reduced: false, snap: false })).toBe(
      ANDROID_KEYBOARD_DURATION_MS,
    );
    expect(keyboardAnimationDuration({ platform: 'ios', eventDuration: 250, reduced: true, snap: false })).toBe(0);
    expect(keyboardAnimationDuration({ platform: 'android', eventDuration: 0, reduced: true, snap: false })).toBe(0);
    expect(keyboardAnimationDuration({ platform: 'ios', eventDuration: 250, reduced: false, snap: true })).toBe(0);
  });

  it('keeps the bottom margin behind the iOS keyboard, so the panel rises in one move', () => {
    expect(iosKeyboardLift(336, 34)).toBe(302);
    expect(iosKeyboardLift(336, 0)).toBe(336);
    // Keyboard hidden: the panel rests where it was.
    expect(iosKeyboardLift(0, 34)).toBe(0);
  });
});
