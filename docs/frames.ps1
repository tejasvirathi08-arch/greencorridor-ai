param([string]$Output)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$canvas=New-Object Drawing.Bitmap(960,540)
$g=[Drawing.Graphics]::FromImage($canvas)
$g.SmoothingMode='AntiAlias'
$g.TextRenderingHint='AntiAliasGridFit'
function MakeBrush($hex){New-Object Drawing.SolidBrush ([Drawing.ColorTranslator]::FromHtml($hex))}
$paper=MakeBrush '#F7F8F3'
$ink=MakeBrush '#103C35'
$green=MakeBrush '#1D7A63'
$gold=MakeBrush '#FFCC76'
$white=MakeBrush '#FFFFFF'
$muted=MakeBrush '#A9CDC1'
$red=MakeBrush '#CD5C38'
$road=New-Object Drawing.Pen ($muted,13)
$path=New-Object Drawing.Pen ($green,9)
$fonts=@{}
function PutText($str,$x,$y,$size,$brush){
 if(!$fonts[$size]){$fonts[$size]=New-Object Drawing.Font ('Segoe UI',[float]$size,[Drawing.FontStyle]::Bold,[Drawing.GraphicsUnit]::Pixel)}
 $g.DrawString($str,$fonts[$size],$brush,[float]$x,[float]$y)
}
$steps=@('Citizen request','Assign a vehicle','Driver accepts','Priority conflict','Approaching J4','Route diversion','Arrival recorded','Digital handover')
$captions=@('A practice request enters the queue.','The dispatcher selects GC-01.','The model starts the journey.','The higher priority unit goes first.','Within 500 m the model turns green.','A roadblock diverts the route.','The last position is cleared.','The hospital confirms receipt.')
$roles=@('CITIZEN','COMMAND CENTRE','AMBULANCE','TRAFFIC CONTROL','TRAFFIC CONTROL','TRAFFIC CONTROL','AMBULANCE','HOSPITAL')
$pts=@([Drawing.Point]::new(460,400),[Drawing.Point]::new(538,400),[Drawing.Point]::new(538,315),[Drawing.Point]::new(636,315),[Drawing.Point]::new(636,225),[Drawing.Point]::new(747,225),[Drawing.Point]::new(747,136),[Drawing.Point]::new(861,136))
for($n=0;$n -lt 240;$n++){
 $s=[Math]::Floor($n/30)
 $g.Clear($paper.Color)
 $g.FillRectangle($ink,0,0,402,540)
 PutText 'GREEN CORRIDOR    /    JAIPUR' 28 28 16 $muted
 PutText ('0'+($s+1)+'    /    '+$roles[$s]) 28 158 15 $gold
 PutText $steps[$s] 26 194 31 $white
 PutText $captions[$s] 28 255 17 $muted
 PutText 'TRAINING   /   ILLUSTRATED WALKTHROUGH' 28 480 13 $white
 $g.FillRectangle($gold,0,532,[int](402*($n+1)/240),8)
 PutText 'Durgapura to SMS' 438 30 25 $ink
 PutText 'SIMULATED JUNCTION NETWORK' 440 70 13 $green
 $g.DrawLines($road,[Drawing.Point[]]$pts)
 $route=$pts
 if($s -ge 5){
  $route=$pts[0..4]+@([Drawing.Point]::new(636,136))+$pts[6..7]
  $g.FillEllipse($red,733,211,28,28)
  PutText 'Closed' 766 212 15 $red
 }
 if($s -gt 0){$g.DrawLines($path,[Drawing.Point[]]$route)}
 for($j=0;$j -lt 8;$j++){
  $p=$route[$j]
  $g.FillEllipse($white,$p.X-10,$p.Y-10,20,20)
  $g.FillEllipse($green,$p.X-6,$p.Y-6,12,12)
 }
 $progress=[Math]::Max(0,[Math]::Min(7,($n-60)*7/120))
 $idx=[Math]::Min(6,[Math]::Floor($progress))
 $a=$route[$idx];$b=$route[($idx+1)]
 $x=[int]($a.X+($b.X-$a.X)*($progress-$idx))
 $y=[int]($a.Y+($b.Y-$a.Y)*($progress-$idx))
 if($s -eq 3){PutText 'GC-02 queued' 655 349 16 $red}
 if($s -eq 4){$g.FillEllipse($green,604,283,64,64);PutText 'J4  GREEN' 680 301 15 $green}
 if($s -gt 0 -and $s -lt 6){
  $g.FillRectangle($ink,$x-34,$y-15,68,30)
  PutText '+ GC-01' ($x-29) ($y-11) 15 $white
 }
 PutText 'Pickup' 437 427 16 $ink
 PutText 'Hospital' 828 159 16 $ink
 PutText ('STEP   '+($s+1)+'    /    8') 800 478 14 $green
 $canvas.Save((Join-Path $Output ("{0:D3}.jpg" -f $n)),[Drawing.Imaging.ImageFormat]::Jpeg)
}
$g.Dispose()
$canvas.Dispose()
