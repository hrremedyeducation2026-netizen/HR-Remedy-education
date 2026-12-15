import { describe, expect, it } from 'vitest';
import { STUDENT_SUCCESS_PLAYLISTS, YOUTUBE_CHANNEL_URL, playlistUrl, studentSuccessPlaylistUrl } from '../../apps/web/src/lib/site';

describe('student success playlist link', () => {
  it('accepts only a YouTube playlist URL', () => {
    expect(playlistUrl('https://www.youtube.com/playlist?list=PLAtQthWXKvxl54AUrDjsxkIKz8PCZF2e8')).toBe(
      'https://www.youtube.com/playlist?list=PLAtQthWXKvxl54AUrDjsxkIKz8PCZF2e8',
    );
    expect(playlistUrl('  https://www.youtube.com/playlist?list=PLAtQthWXKvxnuw7GE58z8VHmU-hwPGWjs ')).toBe(
      'https://www.youtube.com/playlist?list=PLAtQthWXKvxnuw7GE58z8VHmU-hwPGWjs',
    );
  });

  it('rejects channels, single videos, search pages, other hosts and empty values', () => {
    for (const bad of [
      undefined,
      null,
      '',
      YOUTUBE_CHANNEL_URL,
      'https://www.youtube.com/watch?v=abcdefghijk',
      'https://www.youtube.com/watch?v=abcdefghijk&list=PLAtQthWXKvxl54AUrDjsxkIKz8PCZF2e8',
      'https://www.youtube.com/results?search_query=hr+remedy+india',
      'https://youtu.be/abcdefghijk',
      'http://www.youtube.com/playlist?list=PLAtQthWXKvxl54AUrDjsxkIKz8PCZF2e8',
      'https://www.youtube.com.evil.example/playlist?list=PLAtQthWXKvxl54AUrDjsxkIKz8PCZF2e8',
      'https://www.youtube.com/playlist?list=PL<script>',
      'https://www.youtube.com/playlist?list=TODO',
    ]) {
      expect(playlistUrl(bad), String(bad)).toBeNull();
    }
  });

  it('keeps the verified per-area playlists valid', () => {
    for (const url of Object.values(STUDENT_SUCCESS_PLAYLISTS)) expect(playlistUrl(url)).toBe(url);
  });

  it('hides the homepage CTA until a combined playlist is configured', () => {
    // No combined playlist has been published; NEXT_PUBLIC_STUDENT_SUCCESS_PLAYLIST_URL is unset in tests.
    expect(process.env.NEXT_PUBLIC_STUDENT_SUCCESS_PLAYLIST_URL).toBeUndefined();
    expect(studentSuccessPlaylistUrl).toBeNull();
  });
});
