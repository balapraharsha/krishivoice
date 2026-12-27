import os, unittest, io, wave, base64, json
from unittest.mock import patch
from uuid import uuid4
from fastapi.testclient import TestClient
os.environ['FIELD_DB']=':memory:'
os.environ['SARVAM_API_KEY']=''
import field

def wav():
    buf=io.BytesIO()
    with wave.open(buf,'wb') as w:
        w.setparams((1,2,16000,0,'NONE','NONE'))
        w.writeframes(bytes(32000))
    return base64.b64encode(buf.getvalue()).decode()

class TestDesk(unittest.TestCase):
    def setUp(self):
        self.client=TestClient(field.app)
        self.client.get('/')
        self.id=str(uuid4())
        self.facts=dict.fromkeys(field.keys,'')
        self.facts.update(crop='धान',symptoms='पीले पत्ते')

    def send(self,action,role='worker',status=200,**kw):
        r=self.client.post('/api/'+role,headers={'x-field':'1'},json=dict(id=self.id,action=action,**kw))
        self.assertEqual(r.status_code,status,r.text[:100])
        return r.json()

    def test_duplicate(self):
        self.send('sample')
        self.send('sample')
        self.assertEqual(len(self.client.get('/api/list').json()['cases']),1)

    def test_scope(self):
        self.send('sample')
        self.setUp()
        self.assertEqual(self.client.get('/api/list').json()['cases'],[])

    def test_workflow(self):
        for asset in ('workspace.css','document.png','sw.js'):
            self.assertEqual(self.client.get('/'+asset).status_code,200)
        self.assertEqual(self.client.get('/.env').status_code,404)
        self.send('sample',lang='hi-IN')
        self.send('confirm',facts=self.facts)
        self.send('assign','supervisor')
        self.send('uncertain','expert',note='Check field')
        self.send('approve','expert',note='कल मिलते हैं')
        with patch('field.provider',return_value={'audios':[wav()]}) as provider:
            self.send('voice','farmer')
            self.assertTrue(self.send('voice','farmer')['cached'])
            self.assertEqual(provider.call_count,1)
        self.send('acknowledge','farmer')
        self.send('resolve','supervisor')
        self.assertNotIn('update',self.send('reopen','farmer'))

    def test_early_voice(self):
        self.send('sample')
        self.send('voice','farmer',403)

    def test_wrong_role(self):
        self.send('sample')
        self.send('confirm','expert',403,facts=self.facts)

    def test_order(self):
        self.send('sample')
        self.send('approve','expert',409,note='wait')

    def test_missing_key(self):
        self.send('sync',audio=wav(),status=503)

    def test_audio_format(self):
        self.send('sync',audio='wrong',status=422)

    def test_device_time(self):
        self.send('sync',audio=wav(),capturedAt=-1,status=422)
        self.send('sync',audio=wav(),capturedAt=1,importedAt=2,status=422)
        with patch('field.provider',side_effect=[{'transcript':'yellow leaves'},
              {'choices':[{'message':{'content':json.dumps(dict.fromkeys(field.keys))}}]}]):
            report=self.send('sync',audio=wav(),importedAt=1700000000000)
            self.assertEqual(report['importedAt'],1700000000000)
            self.assertNotIn('capturedAt',report)

    def test_retry(self):
        facts=dict.fromkeys(field.keys)
        facts['symptoms']='yellow leaves'
        with patch('field.provider',side_effect=[{'transcript':'వరి or maize yellow leaves'},{},
              {'choices':[{'message':{'content':json.dumps(facts)}}]}]) as p:
            self.send('sync',audio=wav(),status=502)
            self.assertEqual(self.send('sync',audio=wav())['evidence'],facts)
            self.assertEqual(p.call_count,3)

    def test_unsupported(self):
        with self.assertRaises(field.HTTPException):
            field.grounded(self.facts,'धान')

    def test_extra_field(self):
        with self.assertRaises(field.HTTPException):
            field.grounded(dict(self.facts,diagnosis='rust'),'धान पीले पत्ते')

    def test_reset(self):
        self.send('sample')
        self.send('reset')
        self.send('confirm',status=404)


class Geography(unittest.TestCase):
    def test_neighborhood(self):
        from clusters import candidates
        rows=[dict(id=str(i),farm=str(i),tier='reported',lat=16,lon=80+i*.001,
                   observed=0,accuracy=50,crop='rice',symptom='spots') for i in range(3)]
        self.assertEqual(candidates(rows),candidates(rows[::-1]))
        self.assertEqual(candidates(rows)[0]['count'],3)
        for change in [dict(farm='1'),dict(accuracy=101),dict(lat=None),dict(tier='verified'),
                       dict(observed=400000),dict(lon=78),dict(crop='corn')]:
            self.assertFalse(candidates(rows[:2]+[dict(rows[2],**change)]))
