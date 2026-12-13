import csv, io, unittest
from scripts.sync import parse, SCHEMA
Q=SCHEMA['awards'][0]
def sample(rows, fields=None):
    s=io.StringIO(); w=csv.writer(s); w.writerow(fields or ['Timestamp',Q,'Best trip?','Private notes']); w.writerows(rows); return s.getvalue()
class SyncTests(unittest.TestCase):
    def test_tally_privacy_and_duplicates(self):
        raw=sample([['1',' Aidan ','Moroccoooo','secret'],['1',' Aidan ','Moroccoooo','secret'],['2','Joanne','morocco','secret'],['3','','private story','secret']])
        data=parse(raw)
        self.assertEqual(data['responseCount'],3)
        self.assertEqual(data['awards'][0]['votes'],[{'name':'Aidan','count':1},{'name':'Joanne','count':1}])
        self.assertEqual(data['favorites'][0]['votes'][0],{'name':'Morocco','count':2})
        self.assertNotIn('secret',str(data)); self.assertNotIn('private story',str(data))
    def test_invalid(self):
        for raw in ['<html>login</html>','Timestamp,'+Q+'\n']:
            with self.assertRaises(ValueError): parse(raw)
    def test_retain_missing_column(self):
        old=parse(sample([['1','Aidan','Iceland','']]))
        other=SCHEMA['awards'][1]
        new=parse(sample([['1','Andrew']],['Timestamp',other]),old)
        self.assertEqual(new['awards'][0],old['awards'][0])
    def test_decrease(self):
        with self.assertRaises(ValueError): parse(sample([['1','Aidan','','']]),{'responseCount':2})

    def test_gratitude_verbatim(self):
        note='  Thanks, friend!\nReally appreciate you.  '
        raw=sample([['1','Aidan',note,'private']],['Timestamp',Q,'Someone you are grateful for & why','Private notes'])
        result=parse(raw)
        self.assertEqual(result['gratitude'],[note])
        self.assertNotIn('private',str(result))
