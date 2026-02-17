
import React from 'react';
import { 
  Sparkles, 
  Maximize, 
  UserCircle, 
  Droplets, 
  Image as ImageIcon, 
  Eraser, 
  Wand2,
  Type
} from 'lucide-react';
import { EditorTool, ToolConfig } from './types';

export const TOOLS: ToolConfig[] = [
  {
    id: EditorTool.Generate,
    label: 'Text to Image',
    icon: <Sparkles className="w-5 h-5" />,
    description: 'Generate high-quality realistic images from text.',
    promptPrefix: 'A high-quality realistic photo of '
  },
  {
    id: EditorTool.Upscale,
    label: 'Upscale HD',
    icon: <Maximize className="w-5 h-5" />,
    description: 'Enhance resolution and clarity.',
    promptPrefix: 'Upscale this image to 4K resolution, enhancing fine details and textures while maintaining a natural, realistic look.'
  },
  {
    id: EditorTool.FaceEnhance,
    label: 'Face Enhance',
    icon: <UserCircle className="w-5 h-5" />,
    description: 'Naturally refine facial features.',
    promptPrefix: 'Naturally enhance the faces in this photo. Refine skin texture, eyes, and hair without an artificial AI look. Keep original features.'
  },
  {
    id: EditorTool.SkinFix,
    label: 'Skin Tone',
    icon: <Droplets className="w-5 h-5" />,
    description: 'Fix lighting and skin tones.',
    promptPrefix: 'Apply natural skin tone correction and soft lighting to the subject. Preserve skin pores and natural imperfections for realism.'
  },
  {
    id: EditorTool.RemoveBG,
    label: 'Remove BG',
    icon: <ImageIcon className="w-5 h-5" />,
    description: 'Intelligent background removal.',
    promptPrefix: 'Completely remove the background of this image and replace it with a clean, professional studio background.'
  },
  {
    id: EditorTool.ObjectRemove,
    label: 'Magic Eraser',
    icon: <Eraser className="w-5 h-5" />,
    description: 'Draw over objects to remove them.',
    promptPrefix: 'In this image, I have highlighted unwanted objects in bright magenta. Please remove the magenta-colored areas and fill them in seamlessly using the surrounding texture and context.'
  },
  {
    id: EditorTool.Transform,
    label: 'Transform',
    icon: <Wand2 className="w-5 h-5" />,
    description: 'Complete image style transformation.',
    promptPrefix: 'Transform the style of this image into '
  },
  {
    id: EditorTool.Custom,
    label: 'Custom Edit',
    icon: <Type className="w-5 h-5" />,
    description: 'Describe any change you want.',
    promptPrefix: ''
  }
];

export const NEGATIVE_PROMPT = 'cartoon, anime, CGI, plastic skin, fake eyes, over-smooth, illustration, painting, blurry, distorted, low quality, artifact';

export const REALISTIC_TEMPLATE = 'A real human portrait photo, natural skin texture, visible pores, slight imperfections, DSLR camera, 85mm lens, soft daylight, realistic shadows, depth of field, not retouched, cinematic lighting';
