"""Measures the gap between each white flash and its beep. Usage: python3 e2e/sync.py file.mp4"""
import re, subprocess, sys, array
f = sys.argv[1]
meta = subprocess.run(["ffmpeg","-v","error","-i",f,"-vf","signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-","-f","null","-"],capture_output=True,text=True).stdout
t=[float(x) for x in re.findall(r"pts_time:([\d.]+)",meta)]; y=[float(x) for x in re.findall(r"YAVG=([\d.]+)",meta)]
lo,hi=min(y),max(y); mid=(lo+hi)/2
flash=[t[i] for i in range(1,len(y)) if y[i]>mid>=y[i-1]]
pcm=array.array("h",subprocess.run(["ffmpeg","-v","error","-i",f,"-ac","1","-ar","8000","-f","s16le","-"],capture_output=True).stdout)
win=80; lev=[max(map(abs,pcm[i:i+win]),default=0) for i in range(0,len(pcm),win)]
thr=max(lev)*0.3; beep=[]
for i in range(1,len(lev)):
    if lev[i]>thr and (not beep or i*0.01-beep[-1]>0.5): beep.append(i*0.01)
g=[min((b-v for b in beep),key=abs)*1000 for v in flash]
gaps=[b-a for a,b in zip(t,t[1:])]
half=max(1,len(g)//4)
avg=lambda x: sum(x)/len(x)
print(f"flashes {len(flash)} beeps {len(beep)} sound-minus-picture ms: start {avg(g[:half]):.0f} end {avg(g[-half:]):.0f} worst {max(g,key=abs):.0f}; longest frame gap {max(gaps)*1000:.0f} ms; frames {len(t)} in {t[-1]:.1f}s")
