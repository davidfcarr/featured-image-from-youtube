/**
 * BLOCK: blocks
 *
 * Registering a basic block with Gutenberg.
 * Simple block, renders and saves the same content without any interactivity.
 */

//  Import CSS.
import './editor.scss';
import './style.scss';

const { __, _n, sprintf } = wp.i18n;
const { subscribe, select, dispatch, withSelect } = wp.data;
const { Button, RadioControl } = wp.components;
const { Component } = wp.element;
const el = wp.element.createElement;

wp.hooks.addFilter(
    'editor.PostFeaturedImage',
    'enchance-featured-image/disable-featured-image-control',
    wrapPostFeaturedImage
);

function wrapPostFeaturedImage( OriginalComponent ) {
    return function( props ) {
        return (
            el(
                wp.element.Fragment,
                {},
                '',
                el(
                    OriginalComponent,
                    props
                ),
                el(
                    YouTubeCustom
                )
            )
        );
    }
}

let new_youtube_image_added = false;

function getStatusId( url = '' ) {
	return `ythumb-status-${url.replace( /[^a-zA-Z0-9_-]/g, '-' )}`;
}

function getYouTubeImageOptions( postcontent = '' ) {
	const regexp = /(https:\/\/www.youtube.com\/watch\?v=|https:\/\/youtu.be\/)([a-zA-Z0-9_\-]+)/g;
	const yarray = [ ...postcontent.matchAll( regexp ) ];
	const imageoptions = [];
	const imgchoices = [];

	for ( let i = 0; i < yarray.length; i++ ) {
		const videoId = yarray[ i ][ 2 ];
		const variants = [
			{ path: 'maxresdefault.jpg', label: __( 'Max Resolution' ) },
			{ path: 'mqdefault.jpg', label: __( 'Medium Quality' ) },
			{ path: 'default.jpg', label: __( 'Default' ) },
			{ path: '0.jpg', label: __( 'Alt version' ) },
			{ path: '1.jpg', label: __( 'Alt version' ) },
			{ path: '2.jpg', label: __( 'Alt version' ) },
			{ path: '3.jpg', label: __( 'Alt version' ) },
		];

		variants.forEach( ( variant ) => {
			const url = `https://img.youtube.com/vi/${videoId}/${variant.path}`;
			if ( ! imgchoices.includes( url ) ) {
				imageoptions.push( {
					label: (
						<div>
							<span id={ getStatusId( url ) }>{ variant.label }</span>
							<p><img src={ url } alt={ variant.label } /></p>
						</div>
					),
					value: url,
				} );
				imgchoices.push( url );
			}
		} );
	}

	return imageoptions;
}

function setYouTubeFeatured( url = '') {
if ( ! url ) {
	return;
}

const id = getStatusId( url );
const statusEl = document.getElementById( id );
if ( statusEl ) {
	statusEl.textContent = `Fetching: ${url}`;
}

const myHeaders = new Headers();
myHeaders.append('X-WP-Nonce', ythumb.pizza);
const formData = new FormData();
formData.append('url',url);
formData.append('post_id',select("core/editor").getCurrentPostId());
const myRequest = new Request(ythumb.action, {
  method: 'POST',
  headers: myHeaders,
  body: formData,
});

fetch(myRequest)
  .then(response => {
	if ( ! response.ok ) {
		throw new Error( `Request failed: ${response.status}` );
	}
	return response.json()

  })
  .then(data => {
	var el = document.querySelector("button.components-button.editor-post-featured-image__preview img.components-responsive-wrapper__content");
	if ( statusEl ) {
		statusEl.textContent = data.status;
	}
	if(data.status && data.status.indexOf('added') !== -1) {
		if(el)
			el.setAttribute('src',url);
		new_youtube_image_added = true;
	}
  })
  .catch( () => {
	if ( statusEl ) {
		statusEl.textContent = __( 'Could not set featured image. Please try again.' );
	}
  });
}

class YouTubeCustomBase extends Component {

    constructor( props ) {
        super( props );
        this.state = {
            showImages: false,
        };
    }

    toggleImages = () => {
        this.setState( ( previousState ) => ( {
            showImages: ! previousState.showImages,
        } ) );
    }

    render() {
		const imageoptions = getYouTubeImageOptions( this.props.postcontent );
		const imageCount = imageoptions.length;
		var option = '';

		if ( imageCount < 1 ) {
			return null;
		}

		return (
            <div id="youtube-preview-plugin">
				<h3>{ __( 'YouTube preview images' ) }</h3>
				<p>
					{ sprintf(
						_n( '%d YouTube image found', '%d YouTube images found that you can use as your featured image', imageCount ),
						imageCount
					) }
				</p>
				<Button isSecondary onClick={ this.toggleImages }>
					{ this.state.showImages ? __( 'Hide images' ) : __( 'Show images' ) }
				</Button>
				{ this.state.showImages && (
					<RadioControl options={imageoptions} selected={option} onChange={ (option) => setYouTubeFeatured(option) } />
				) }
			</div>
        );
    }
}

const YouTubeCustom = withSelect( ( selector ) => ( {
    postcontent: selector( 'core/editor' ).getEditedPostContent() || '',
} ) )( YouTubeCustomBase );

		let wasSavingPost = select( 'core/editor' ).isSavingPost();
		let wasAutosavingPost = select( 'core/editor' ).isAutosavingPost();
		let wasPreviewingPost = select( 'core/editor' ).isPreviewingPost();
		// determine whether to show notice
		subscribe( () => {
			const isSavingPost = select( 'core/editor' ).isSavingPost();
			const isAutosavingPost = select( 'core/editor' ).isAutosavingPost();
			const isPreviewingPost = select( 'core/editor' ).isPreviewingPost();
			
			// Save metaboxes on save completion, except for autosaves that are not a post preview.
			const shouldTriggerTemplateNotice = (
					( wasSavingPost && ! isSavingPost && ! wasAutosavingPost ) ||
					( wasAutosavingPost && wasPreviewingPost && ! isPreviewingPost )
				);

			// Save current state for next inspection.
			wasSavingPost = isSavingPost;
			wasAutosavingPost = isAutosavingPost;
			wasPreviewingPost = isPreviewingPost;
	
			if ( shouldTriggerTemplateNotice && !new_youtube_image_added ) {
				var postcontent = select("core/editor").getEditedPostContent();
				const regexp = /(https:\/\/www.youtube.com\/watch\?v=|https:\/\/youtu.be\/)([a-zA-Z0-9_\-]+)/g;
				const yarray = [...postcontent.matchAll(regexp)];
				if(yarray.length > 0)
				{
					dispatch('core/notices').createNotice(
						'info', // Can be one of: success, info, warning, error.
						__('See Featured Image panel of sidebar if you want to add the YouTube preview image'), // Text string to display.
						{
							id: 'youtube-prompt', //assigning an ID prevents the notice from being added repeatedly
							isDismissible: true, // Whether the user can dismiss the notice.
							// Any actions the user can perform.
							actions: [
							]
						}
					);
				}

			}//trigger template notice
} );//end subscribe