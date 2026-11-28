import unittest
from app import solve

class Quality(unittest.TestCase):
    def test_single_bit_errors_with_distant_alternatives(self):
        for bit in range(6):
            bits = format(32 ^ (1 << bit), "06b")
            self.assertEqual(solve({"cells":[bits],"words":["a","y"]})["word"],"a")

    def test_large_dictionary(self):
        from itertools import product
        words = ["".join(chars) for chars in product("abcdefgh", repeat=4)]
        self.assertEqual(solve({"cells":["100000"]*4,"words":words})["word"],"aaaa")
