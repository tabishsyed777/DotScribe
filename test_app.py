import unittest
from app import solve

class ModelTests(unittest.TestCase):
    def test_clean(self):
        self.assertEqual(solve({"cells":["100000","110000"],"words":["ab","ba"]})["word"],"ab")
    def test_noise(self):
        self.assertEqual(solve({"cells":["100001"],"words":["a","z"]})["distance"],1)
    def test_tie(self):
        self.assertIsNone(solve({"cells":["100000"],"words":["b","c"]})["word"])
    def test_out_of_scope(self):
        self.assertIsNone(solve({"cells":["111111"],"words":["a"]})["word"])
    def test_length(self):
        self.assertIsNone(solve({"cells":["100000"],"words":["aa"]})["word"])
    def test_validation(self):
        for obj in [{},{"cells":["10000x"],"words":["a"]},{"cells":["100000"],"words":["é"]}]:
            with self.assertRaises(ValueError): solve(obj)

class InterfaceTests(unittest.TestCase):
    def invoke(self, data):
        import subprocess,sys
        return subprocess.run([sys.executable,"app.py"],input=data,text=True,capture_output=True)
    def test_example(self):
        import json,pathlib
        data=pathlib.Path("example.json").read_text()
        result=self.invoke(data)
        self.assertEqual(result.returncode,0)
        self.assertEqual(json.loads(result.stdout),solve(json.loads(data)))
    def test_invalid_json(self):
        self.assertEqual(self.invoke("{").returncode,2)
    def test_oversize(self):
        self.assertEqual(self.invoke(" "*65537).returncode,2)
