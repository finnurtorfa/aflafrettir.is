# -*- coding: utf-8 -*-
import unittest

from helpers.text import remove_html_tags, truncate


class TruncateTests(unittest.TestCase):

  def test_short_text(self):
    self.assertEqual(truncate('Aflinn'), 'Aflinn. ')
    self.assertEqual(truncate('Aflinn  ', span=False), 'Aflinn. ')
    self.assertEqual(truncate('Aflinn', 6), 'Aflinn. ')
    self.assertEqual(truncate(''), '')

  def test_existing_punctuation(self):
    for mark in ('.', '!', '?', '...', '…'):
      text = 'Aflinn' + mark
      self.assertEqual(truncate(text), text)
    text = remove_html_tags('<p>Fréttir</p><p>Aflinn?</p>')
    self.assertEqual(truncate(text), 'Fréttir. Aflinn? ')

  def test_truncated_text(self):
    text = 'Meiri afli í dag'
    self.assertEqual(truncate(text, 10), 'Meiri <span class="readmore">afli. ...</span>')
    self.assertEqual(truncate(text, 10, span=False), 'Meiri afli. ...')
    self.assertEqual(truncate(text, 10, ' more', False), 'Meiri afli. more')
    self.assertEqual(truncate('Afli! í dag', 5, span=False), 'Afli! ...')

  def test_long_word(self):
    self.assertEqual(truncate('Aflafréttir', 4, span=False), 'Afla. ...')
    self.assertEqual(truncate('Afli', 0), '')
